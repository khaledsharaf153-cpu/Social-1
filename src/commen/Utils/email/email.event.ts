import { EventEmitter } from "node:events";
import type { emailSubjectEnum } from "../../enums/email.enum.js";
import emailService from "./email.service.js";

export const emailEvents = new EventEmitter();

emailEvents.on(
  "send-OTP",
  async ({ email, subject }: { email: string; subject: emailSubjectEnum }) => {
    try {
      await emailService.sendOTP({ email, subject });
    } catch (error) {
      console.log(error);
    }
  },
);
