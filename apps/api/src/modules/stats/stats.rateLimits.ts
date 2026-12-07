import { userRateLimit } from "../../middleware/rateLimits.js";
import { RATE_LIMITS } from "../../constants.js";

export const statsReadRateLimiter = userRateLimit(RATE_LIMITS.READ_PER_USER);
