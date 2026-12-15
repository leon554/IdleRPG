import type { RequestHandler } from "express";
import { isBanned } from "@idlerpg/shared";
import { forbidden } from "../http/errors.js";
import { getAuthUser } from "./requireAuth.js";

export const requireNotBanned: RequestHandler = (_req, res, next) => {
    const user = getAuthUser(res);
    if (isBanned(user)) {
        throw forbidden("account_banned", { reason: user.banReason, bannedUntil: user.bannedUntil?.toISOString() ?? null });
    }
    next();
};
