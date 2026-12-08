import { Router } from "express";
import type { Request, Response, NextFunction } from "express";
import { responseFormatter } from "../../Middleware/response.middleware.js";
import type { IResponse } from "../../commen/types/interface.js";
import { validationMiddleware } from "../../Middleware/validation.middleware.js";
import {
  confirmEmailSchema,
  forgetPasswordOTPSchema,
  loginSchema,
  resendOTPSchema,
  resetPasswordSchema,
  signupSchema,
  verifyForgotPasswordOTPSchema,
} from "./auth.validation.js";
import authService from "./auth.service.js";

export const authRouter = Router();

authRouter.post(
  "/signup",
  validationMiddleware(signupSchema),
  responseFormatter(async (req: Request): Promise<IResponse<void> | void> => {
    await authService.signup(req.body);

    return { statusCode: 201, message: "Account created successfully" };
  }),
);

authRouter.post(
  "/login",
  validationMiddleware(loginSchema),
  responseFormatter(async (req: Request) => {
    const result = await authService.login(req.validatedData.body);

    return { statusCode: 200, data: result };
  }),
);

authRouter.patch(
  "/confirm-email",
  validationMiddleware(confirmEmailSchema),
  responseFormatter(async (req: Request) => {
    await authService.confirmEmail(req.validatedData.body);
  }),
);

authRouter.post(
  "/resend-otp",
  validationMiddleware(resendOTPSchema),
  responseFormatter(async (req: Request) => {
    await authService.resendConfirmEmail(req.validatedData.body.email);
  }),
);

authRouter.post(
  "/send-otp-forget-password",
  validationMiddleware(forgetPasswordOTPSchema),
  responseFormatter(async (req: Request) => {
    await authService.sendOTPForgotPassword(req.validatedData.body.email);
  }),
);

authRouter.post(
  "/verify-forgot-password-otp",
  validationMiddleware(verifyForgotPasswordOTPSchema),
  responseFormatter(async (req: Request) => {
    await authService.verifyForgotPasswordOTP(req.validatedData.body);
  }),
);

authRouter.patch(
  "/reset-password",
  validationMiddleware(resetPasswordSchema),
  responseFormatter(async (req: Request) => {
    await authService.resetPassword(req.validatedData.body);
  }),
);

authRouter.post(
  "signup-with-google",
  responseFormatter(async (req: Request) => {
    const { statusCode, tokens } = await authService.signupOrLoginWithGoogle(
      req.body.idToken,
    );
    return { statusCode: statusCode, data: tokens };
  }),
);
