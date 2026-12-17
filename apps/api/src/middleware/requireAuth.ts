import type { RequestHandler, Response } from "express";
import type { AuthUser } from "@idlerpg/shared";
import { authenticate } from "../modules/auth/auth.service.js";
import { addLogFields } from "../logging/requestContext.js";

export const requireAuth: RequestHandler = async (req, res, next) => {
    const header = req.get("Authorization");
    const token = header?.startsWith("Bearer ") ? header.slice(7) : undefined;

    const { user, sessionId } = await authenticate(token);

    res.locals.user = user satisfies AuthUser;
    res.locals.sessionId = sessionId;
    req.log = req.log.child({ userId: user.id });
    addLogFields({ userId: user.id });
    next();
};

export function getAuthUser(res: Response): AuthUser {
  return res.locals.user as AuthUser;
}
