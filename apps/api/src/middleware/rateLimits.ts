import { rateLimit } from "./rateLimit.js";
import { getAuthUser } from "./requireAuth.js";
import { RATE_LIMITS } from "../constants.js";

type Limit = { windowMS: number; maxRequests: number };

export const ipRateLimit = (limit: Limit) => rateLimit({ ...limit, key: (req) => req.ip });

const bodyEmail = (body: unknown) => {
    const email = (body as { email?: unknown } | undefined)?.email;
    return typeof email === "string" ? email.trim().toLowerCase() : undefined;
};

export const emailRateLimit = (limit: Limit) => rateLimit({ ...limit, key: (req) => bodyEmail(req.body) });

export const userRateLimit = (limit: Limit) => rateLimit({ ...limit, key: (_, res) => getAuthUser(res).id });

export const globalIpRateLimiter = ipRateLimit(RATE_LIMITS.GLOBAL_PER_IP);
