import type { RequestHandler } from "express";
import { forbidden } from "../http/errors.js";
import { getAuthUser } from "./requireAuth.js";

export const requireVerified: RequestHandler = (_req, res, next) => {
    if (!getAuthUser(res).emailVerifiedAt) throw forbidden("email_not_verified");
    next();
};
