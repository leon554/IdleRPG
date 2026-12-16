import type { RequestHandler } from "express";
import type { Role } from "@idlerpg/shared";
import { notFound } from "../http/errors.js";
import { getAuthUser } from "./requireAuth.js";

export const requireRole = (...roles: Role[]): RequestHandler => (_req, res, next) => {
    if (!roles.includes(getAuthUser(res).role)) throw notFound("not_found");
    next();
};
