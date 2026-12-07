import { userRateLimit } from "../../middleware/rateLimits.js";
import { RATE_LIMITS } from "../../constants.js";

export const marketReadRateLimiter = userRateLimit(RATE_LIMITS.READ_PER_USER);
export const priceHistoryRateLimiter = userRateLimit(RATE_LIMITS.HEAVY_READ_PER_USER);
export const marketWriteRateLimiter = userRateLimit(RATE_LIMITS.MARKET_WRITE_PER_USER);
