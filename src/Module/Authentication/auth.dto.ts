import z from "zod";
import type {
  confirmEmailSchema,
  forgetPasswordOTPSchema,
  loginSchema,
  resendOTPSchema,
  resetPasswordSchema,
  signupSchema,
  verifyForgotPasswordOTPSchema,
} from "./auth.validation.js";

export type signupDTO = z.infer<typeof signupSchema>;
export type loginDTO = z.infer<typeof loginSchema>;
export type confirmEmailDTO = z.infer<typeof confirmEmailSchema>;
export type resendOTPDTO = z.infer<typeof resendOTPSchema>;
export type forgetPasswordOTP_DTO = z.infer<typeof forgetPasswordOTPSchema>;
export type verifyForgotPasswordOTP_DTO = z.infer<
  typeof verifyForgotPasswordOTPSchema
>;
export type resetPasswordDTO = z.infer<typeof resetPasswordSchema>;
