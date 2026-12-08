import { Router } from "express";
import { responseFormatter } from "../../Middleware/response.middleware.js";
import { validationMiddleware } from "../../Middleware/validation.middleware.js";
import { confirmEmailSchema, forgetPasswordOTPSchema, loginSchema, resendOTPSchema, resetPasswordSchema, signupSchema, verifyForgotPasswordOTPSchema, } from "./auth.validation.js";
import authService from "./auth.service.js";
export const authRouter = Router();
authRouter.post("/signup", validationMiddleware(signupSchema), responseFormatter(async (req) => {
    await authService.signup(req.body);
    return { statusCode: 201, message: "Account created successfully" };
}));
authRouter.post("/login", validationMiddleware(loginSchema), responseFormatter(async (req) => {
    const result = await authService.login(req.validatedData.body);
    return { statusCode: 200, data: result };
}));
authRouter.patch("/confirm-email", validationMiddleware(confirmEmailSchema), responseFormatter(async (req) => {
    await authService.confirmEmail(req.validatedData.body);
}));
authRouter.post("/resend-otp", validationMiddleware(resendOTPSchema), responseFormatter(async (req) => {
    await authService.resendConfirmEmail(req.validatedData.body.email);
}));
authRouter.post("/send-otp-forget-password", validationMiddleware(forgetPasswordOTPSchema), responseFormatter(async (req) => {
    await authService.sendOTPForgotPassword(req.validatedData.body.email);
}));
authRouter.post("/verify-forgot-password-otp", validationMiddleware(verifyForgotPasswordOTPSchema), responseFormatter(async (req) => {
    await authService.verifyForgotPasswordOTP(req.validatedData.body);
}));
authRouter.patch("/reset-password", validationMiddleware(resetPasswordSchema), responseFormatter(async (req) => {
    await authService.resetPassword(req.validatedData.body);
}));
authRouter.post("signup-with-google", responseFormatter(async (req) => {
    const { statusCode, tokens } = await authService.signupOrLoginWithGoogle(req.body.idToken);
    return { statusCode: statusCode, data: tokens };
}));
