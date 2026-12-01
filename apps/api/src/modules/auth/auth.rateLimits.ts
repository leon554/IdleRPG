import { rateLimit } from "../../middleware/rateLimit.js";
import { getAuthUser } from "../../middleware/requireAuth.js";
import { RATE_LIMITS } from "../../constants.js";

export const emailIpRateLimiter = rateLimit({...RATE_LIMITS.EMAIL_PER_IP, key: (req, _) => {
    return `${req.ip}`
}})

export const emailUserRateLimiter = rateLimit({...RATE_LIMITS.EMAIL_PER_USER, key: (_, res) => {
    return `${getAuthUser(res).id}`
}})

export const signUpRateLimiter = rateLimit({...RATE_LIMITS.SIGN_UP_PER_IP, key: (req, _) => {
    return `${req.ip}`
}})

export const loginRateLimiter = rateLimit({...RATE_LIMITS.LOGIN_PER_IP, key: (req, _) => {
    return `${req.ip}`
}})
