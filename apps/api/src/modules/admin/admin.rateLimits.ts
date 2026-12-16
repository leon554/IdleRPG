import { userRateLimit } from "../../middleware/rateLimits.js";
import { RATE_LIMITS } from "../../constants.js";

export const adminReadRateLimiter = userRateLimit(RATE_LIMITS.ADMIN_READ_PER_USER);
export const adminWriteRateLimiter = userRateLimit(RATE_LIMITS.ADMIN_WRITE_PER_USER);
