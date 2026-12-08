import type { MailComposerAttachment } from "nodemailer/lib/mail-composer";
import { transporter } from "./email.config.js";
import { hashValue } from "../../../security/hashing.js";
import { createOTP } from "./OTP.js";
import { emailTemplate } from "./email.template.js";
import type { emailSubjectEnum } from "../../enums/email.enum.js";
import { BadRequestException } from "../../types/exceptions.js";
import type { CacheService } from "../../cache/cache.service.js";
import cacheService from "../../cache/cache.service.js";

export class EmailService {
  private _cacheService: CacheService;

  constructor() {
    this._cacheService = cacheService;
  }

  async sendEmail({
    from = '"Example Team" <khaledsharaf153@gmail.com>',
    to,
    cc,
    bcc,
    subject,
    html,
    attachments,
  }: {
    from?: string;
    to: string;
    cc?: string;
    bcc?: string;
    subject: emailSubjectEnum;
    html: string;
    attachments?: MailComposerAttachment[];
  }) {
    try {
      const info = await transporter.sendMail({
        from,
        to,
        subject,
        html,
        attachments,
        // attachments: [
        //   {
        //     filename: "test.txt",
        //     content: "this for test",
        //     contentType: "text/plain",
        //   },
        // ],
      });
    } catch (err) {
      console.error("Error while sending mail:", err);
    }
  }

  async sendOTP({
    email,
    subject,
  }: {
    email: string;
    subject: emailSubjectEnum;
  }) {
    const otp = createOTP();
    await this.sendEmail({
      to: email,
      subject,
      html: emailTemplate[subject](otp),
    });

    await this._cacheService.setCacheValue(
      this._cacheService.getEmailKey(email, subject),
      await hashValue(String(otp)),
      {
        expiration: { type: "EX", value: 180 },
      },
    );

    if (
      await this._cacheService.getCacheValue(
        this._cacheService.getEmailTrialsKey(email, subject),
      )
    ) {
      await this._cacheService.incrKey(
        this._cacheService.getEmailTrialsKey(email, subject),
      );
    } else {
      await this._cacheService.setCacheValue(
        this._cacheService.getEmailTrialsKey(email, subject),
        "1",
        {
          expiration: { type: "EX", value: 15 * 60 },
        },
      );
    }
  }

  async checkOTP(email: string, subject: string) {
    const old_OTP_TTL = await this._cacheService.ttl(
      this._cacheService.getEmailKey(email, subject),
    );

    if (old_OTP_TTL > 0) {
      throw new BadRequestException({
        message: `Old OTP stil valid ${old_OTP_TTL}s`,
      });
    }

    const isBanned = await this._cacheService.isExists(
      this._cacheService.getEmailBanKey(email, subject),
    );
    if (isBanned) {
      throw new BadRequestException({ message: "Please try again later" });
    }

    const userTrials = await this._cacheService.getCacheValue(
      this._cacheService.getEmailTrialsKey(email, subject),
    );
    if (userTrials == 2) {
      await this._cacheService.setCacheValue(
        this._cacheService.getEmailBanKey(email, subject),
        "0",
        {
          expiration: { type: "EX", value: 15 * 60 },
        },
      );
    }
  }
}

export default new EmailService();
