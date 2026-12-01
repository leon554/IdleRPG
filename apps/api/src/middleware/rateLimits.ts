import { rateLimit } from "./rateLimit.js";
import { RATE_LIMITS } from "../constants.js";

export const globalIpRateLimiter = rateLimit({...RATE_LIMITS.GLOBAL_PER_IP, key: (req, _) => {
    return `${req.ip}`
}})
