import { userRateLimit } from "../../middleware/rateLimits.js";
import { RATE_LIMITS } from "../../constants.js";

export const equipmentReadRateLimiter = userRateLimit(RATE_LIMITS.READ_PER_USER);
export const equipmentActionRateLimiter = userRateLimit(RATE_LIMITS.ACTION_PER_USER);
