import { emailRateLimit, ipRateLimit, userRateLimit } from "../../middleware/rateLimits.js";
import { RATE_LIMITS } from "../../constants.js";

export const emailIpRateLimiter = ipRateLimit(RATE_LIMITS.EMAIL_PER_IP);
export const emailUserRateLimiter = userRateLimit(RATE_LIMITS.EMAIL_PER_USER);
export const sendEmailCodeRateLimiter = userRateLimit(RATE_LIMITS.EMAIL_PER_USER);
export const signUpRateLimiter = ipRateLimit(RATE_LIMITS.SIGN_UP_PER_IP);
export const loginRateLimiter = ipRateLimit(RATE_LIMITS.LOGIN_PER_IP);
export const authReadRateLimiter = userRateLimit(RATE_LIMITS.READ_PER_USER);
export const authActionRateLimiter = userRateLimit(RATE_LIMITS.ACTION_PER_USER);
export const profileUpdateRateLimiter = userRateLimit(RATE_LIMITS.PROFILE_UPDATE_PER_USER);
export const accountDeleteRateLimiter = userRateLimit(RATE_LIMITS.ACCOUNT_DELETE_PER_USER);
export const passwordResetIpRateLimiter = ipRateLimit(RATE_LIMITS.EMAIL_PER_IP);
export const passwordResetRequestEmailRateLimiter = emailRateLimit(RATE_LIMITS.PASSWORD_RESET_REQUEST_PER_EMAIL);
export const passwordResetAttemptIpRateLimiter = ipRateLimit(RATE_LIMITS.EMAIL_PER_IP);
export const passwordResetAttemptEmailRateLimiter = emailRateLimit(RATE_LIMITS.PASSWORD_RESET_ATTEMPT_PER_EMAIL);
