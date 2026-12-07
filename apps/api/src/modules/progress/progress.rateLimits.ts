import { userRateLimit } from "../../middleware/rateLimits.js";
import { RATE_LIMITS } from "../../constants.js";

export const progressReadRateLimiter = userRateLimit(RATE_LIMITS.READ_PER_USER);
export const leaderboardRateLimiter = userRateLimit(RATE_LIMITS.HEAVY_READ_PER_USER);
