import { Router } from "express";
import { requireAuth } from "../../middleware/requireAuth.js";
import {
    accountDeleteRateLimiter, authActionRateLimiter, authReadRateLimiter, emailIpRateLimiter, emailUserRateLimiter, loginRateLimiter,
    passwordResetAttemptEmailRateLimiter, passwordResetAttemptIpRateLimiter, passwordResetIpRateLimiter,
    passwordResetRequestEmailRateLimiter, profileUpdateRateLimiter, sendEmailCodeRateLimiter, signUpRateLimiter,
} from "./auth.rateLimits.js";
import * as authController from "./auth.controller.js";

export const authRouter = Router();

authRouter.post("/signup", signUpRateLimiter, authController.signUp);
authRouter.post("/verify-email-code", emailIpRateLimiter, requireAuth, emailUserRateLimiter, authController.verifyEmailCode);
authRouter.post("/login", loginRateLimiter, authController.logIn);
authRouter.post("/forgot-password", passwordResetIpRateLimiter, passwordResetRequestEmailRateLimiter, authController.forgotPassword);
authRouter.post("/reset-password", passwordResetAttemptIpRateLimiter, passwordResetAttemptEmailRateLimiter, authController.resetPassword);
authRouter.get("/get-user", requireAuth, authReadRateLimiter, authController.getUser);
authRouter.patch("/profile-string", requireAuth, profileUpdateRateLimiter, authController.updateProfileString);
authRouter.post("/send-new-email-code", requireAuth, sendEmailCodeRateLimiter, authController.sendNewEmailCode);
authRouter.post("/logout", requireAuth, authActionRateLimiter, authController.logOut);
authRouter.post("/delete-account", requireAuth, accountDeleteRateLimiter, authController.deleteAccount);
