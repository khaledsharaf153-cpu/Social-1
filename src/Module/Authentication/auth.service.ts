import type { JwtPayload } from "jsonwebtoken";
import type { CacheService } from "../../commen/cache/cache.service.js";
import cacheService from "../../commen/cache/cache.service.js";
import { emailSubjectEnum } from "../../commen/enums/email.enum.js";
import type { TokneService } from "../../commen/Tokens/token.service.js";
import tokenService from "../../commen/Tokens/token.service.js";
import {
  BadRequestException,
  ConflictExceptions,
  NotFoundException,
  UnauthorizedException,
} from "../../commen/types/exceptions.js";
import { emailEvents } from "../../commen/Utils/email/email.event.js";
import type { EmailService } from "../../commen/Utils/email/email.service.js";
import emailService from "../../commen/Utils/email/email.service.js";
import userRepository, {
  UserRepository,
} from "../../DB/Repository/user.repository.js";
import { encryptValue } from "../../security/encryption.js";
import { compareValue, hashValue } from "../../security/hashing.js";
import type {
  confirmEmailDTO,
  forgetPasswordOTP_DTO,
  loginDTO,
  resendOTPDTO,
  resetPasswordDTO,
  signupDTO,
  verifyForgotPasswordOTP_DTO,
} from "./auth.dto.js";
import { OAuth2Client } from "google-auth-library";
import { GOOGLE_CLIENT_ID } from "../../config/config.js";
import { userProviderEnum } from "../../commen/enums/user.enum.js";

class AuthService {
  private _userRepo: UserRepository;
  private _tokenService: TokneService;
  private _cacheService: CacheService;
  private _emailService: EmailService;
  private _client: OAuth2Client;

  constructor() {
    this._userRepo = userRepository;
    this._tokenService = tokenService;
    this._cacheService = cacheService;
    this._emailService = emailService;
    this._client = new OAuth2Client();
  }

  signup = async (data: signupDTO["body"]): Promise<void> => {
    const { email } = data;
    const user = await this._userRepo.findOneDoc({ filter: { email } });

    if (user) {
      throw new ConflictExceptions({ message: "Email already exists" });
    }

    data.password = await hashValue(data.password);
    if (data.phoneNumber) {
      data.phoneNumber = encryptValue(data.phoneNumber);
    }

    await this._userRepo.createDoc({ docs: data });

    emailEvents.emit("send-OTP", {
      email,
      subject: emailSubjectEnum.CONFIRM_EMAIL,
    });
  };

  login = async (
    data: loginDTO["body"],
  ): Promise<{
    accessToken: string;
    refreshToken: string;
  }> => {
    const { email, password } = data;
    const user = await this._userRepo.findOneDoc({ filter: { email } });

    if (!user) {
      throw new UnauthorizedException({ message: "Invalid email or password" });
    }

    if (!user.confirmEmail) {
      throw new UnauthorizedException({ message: "Confirm your email" });
    }

    const isMatch = await compareValue(password, user.password);
    if (!isMatch) {
      throw new UnauthorizedException({ message: "Invalid email or password" });
    }

    return this._tokenService.createLoginTokens({ user });
  };

  async confirmEmail(bodyData: confirmEmailDTO["body"]) {
    const { email, otp } = bodyData;

    const user = await this._userRepo.findOneDoc({
      filter: { email, confirmEmail: false },
    });

    if (!user) {
      throw new NotFoundException();
    }

    const hashedOTP = await this._cacheService.getCacheValue(
      this._cacheService.getEmailKey(email, emailSubjectEnum.CONFIRM_EMAIL),
    );

    if (!hashedOTP) {
      throw new BadRequestException();
    }

    const isOTPValid = await compareValue(otp, hashedOTP);
    if (!isOTPValid) {
      throw new BadRequestException();
    }

    user.confirmEmail = true;
    await user.save();
    await this._cacheService.deleteCacheValue(
      this._cacheService.getEmailKey(email, emailSubjectEnum.CONFIRM_EMAIL),
    );
  }

  async resendConfirmEmail(email: string) {
    const user = await this._userRepo.findOneDoc({
      filter: { email, confirmEmail: false },
    });

    if (!user) {
      throw new NotFoundException();
    }

    await this._emailService.checkOTP(email, emailSubjectEnum.CONFIRM_EMAIL);

    emailEvents.emit("send-OTP", {
      email,
      subject: emailSubjectEnum.CONFIRM_EMAIL,
    });
  }

  async sendOTPForgotPassword(email: string) {
    const user = await this._userRepo.findOneDoc({
      filter: { email, confirmEmail: true },
    });

    if (!user) {
      return;
    }

    await this._emailService.checkOTP(email, emailSubjectEnum.FORGOT_PASSWORD);

    emailEvents.emit("send-OTP", {
      email,
      subject: emailSubjectEnum.FORGOT_PASSWORD,
    });
  }

  async verifyForgotPasswordOTP(bodyData: verifyForgotPasswordOTP_DTO["body"]) {
    const { email, otp } = bodyData;

    const user = await this._userRepo.findOneDoc({
      filter: { email, confirmEmail: true },
    });

    if (!user) {
      throw new NotFoundException();
    }

    const hashedOTP = await this._cacheService.getCacheValue(
      this._cacheService.getEmailKey(email, emailSubjectEnum.FORGOT_PASSWORD),
    );

    if (!hashedOTP) {
      throw new BadRequestException();
    }

    const isOTPValid = await compareValue(otp, hashedOTP);
    if (!isOTPValid) {
      throw new BadRequestException();
    }

    return user;
  }

  async resetPassword(bodyData: resetPasswordDTO["body"]) {
    const { email, otp, newPassword } = bodyData;

    const user = await this.verifyForgotPasswordOTP({ email, otp });

    user.password = await hashValue(newPassword);
    user.changeCredentialTime = Date.now() as unknown as string;
    await user.save();

    const result = await Promise.all([
      this._cacheService.getAllKeys(
        this._cacheService.getUserRevokeTokenKeyPrefix(user.id),
      ),
      this._cacheService.getAllKeys(
        this._cacheService.getEmailKey(email, emailSubjectEnum.FORGOT_PASSWORD),
      ),
    ]);

    await this._cacheService.deleteCacheValue([...result[0], ...result[1]]);
  }

  private async _verify(token: string) {
    const ticket = await this._client.verifyIdToken({
      idToken: token,
      audience: GOOGLE_CLIENT_ID,
    });
    return ticket.getPayload();
  }

  async signupOrLoginWithGoogle(idToken: string) {
    const result = await this._verify(idToken);

    if (!result?.email_verified) {
      throw new UnauthorizedException();
    }

    const user = await this._userRepo.findOneDoc({
      filter: { email: result.email! },
    });
    if (user) {
      if (user.provider === userProviderEnum.SYSTEM) {
        throw new BadRequestException({
          message: "you need to login using password",
        });
      }
      if (user.provider === userProviderEnum.GOOGLE) {
        return {
          statusCode: 200,
          tokens: this._tokenService.createLoginTokens({ user }),
        };
      }
    }

    const newUser = await this._userRepo.createDoc({
      docs: {
        username: `${result!.given_name} ${result!.family_name}`,
        email: result!.email,
        provider: userProviderEnum.GOOGLE,
        confirmEmail: true,
      },
    });

    return {
      statusCode: 201,
      tokens: this._tokenService.createLoginTokens({ user: newUser }),
    };
  }
}

export default new AuthService();
