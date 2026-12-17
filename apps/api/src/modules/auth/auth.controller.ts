import type { RequestHandler } from "express";
import { getAuthUser } from "../../middleware/requireAuth.js";
import { withBody } from "../../validation/validate.js";
import {
    deleteAccountSchema, emailVerificationSchema, forgotPasswordSchema, loginSchema, resetPasswordSchema, signUpSchema,
    updateProfileStringSchema,
} from "./auth.schemas.js";
import * as authService from "./auth.service.js";

export const signUp = withBody(signUpSchema, async (body, _req, res) => {
    res.status(201).json(await authService.signUp(body));
});

export const verifyEmailCode = withBody(emailVerificationSchema, async (body, _req, res) => {
    res.status(200).json(await authService.verifyEmailCode(getAuthUser(res), body.emailCode));
});

export const logIn = withBody(loginSchema, async (body, _req, res) => {
    res.status(200).json(await authService.logIn(body.email, body.password));
});

export const getUser: RequestHandler = async (_req, res) => {
    res.status(200).json(await authService.getUser(getAuthUser(res).id));
};

export const updateProfileString = withBody(updateProfileStringSchema, async (body, _req, res) => {
    res.status(200).json(await authService.updateProfileString(getAuthUser(res).id, body.profileString));
});

export const sendNewEmailCode: RequestHandler = async (_req, res) => {
    res.status(200).json(await authService.sendNewEmailVerificationCode(getAuthUser(res)));
};

export const logOut: RequestHandler = async (req, res) => {
    const token = req.headers.authorization?.replace(/^Bearer\s+/i, "") ?? "";
    res.status(200).json(await authService.logOut(getAuthUser(res).id, token));
};

export const deleteAccount = withBody(deleteAccountSchema, async (body, _req, res) => {
    res.status(200).json(await authService.deleteAccount(getAuthUser(res).id, body.password));
});

export const forgotPassword = withBody(forgotPasswordSchema, async (body, _req, res) => {
    res.status(200).json(authService.sendForgotPasswordEmailCode(body.email));
});

export const resetPassword = withBody(resetPasswordSchema, async (body, _req, res) => {
    await authService.resetPassword(body.email, body.code, body.password);
    res.status(204).end();
});
