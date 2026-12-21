import { INVENTORY_SPACE_STEP, SLOT_PRICE } from "@idlerpg/shared";

const SECOND_MS = 1000;
export const MINUTE_MS = 60 * SECOND_MS;
export const HOUR_MS = 60 * MINUTE_MS;
export const DAY_MS = 24 * HOUR_MS;

const SESSION_TOKEN_BYTES = 32;
const BASE64_BITS_PER_CHAR = 6;

export const EmailVerificationPurpose = {
    EmailVerification: "verify_email",
    PasswordReset: "reset_password",
} as const;

export const AUTH = {
    PASSWORD_SALT_ROUNDS: 12,
    SESSION_TOKEN_BYTES,
    SESSION_TOKEN_LENGTH: Math.ceil((SESSION_TOKEN_BYTES * 8) / BASE64_BITS_PER_CHAR),
    SESSION_EXPIRATION_MS: 30 * DAY_MS,
    SESSION_REFRESH_AFTER_MS: DAY_MS,
    EMAIL_CODE_DIGITS: 6,
    EMAIL_CODE_EXPIRATION_MS: 10 * MINUTE_MS,
    EMAIL_CODE_RESEND_COOLDOWN_MS: MINUTE_MS,
    MAX_EMAIL_CODE_ATTEMPTS: 5,
} as const;

export const EMAIL = {
    SEND_TIMEOUT_MS: 10_000,
    SUPPORT_ADDRESS: "support@idlesmith.app",
} as const;

export const RATE_LIMITS = {
    GLOBAL_PER_IP: { windowMS: MINUTE_MS, maxRequests: 600 },
    EMAIL_PER_IP: { windowMS: MINUTE_MS, maxRequests: 5 },
    EMAIL_PER_USER: { windowMS: HOUR_MS, maxRequests: 10 },
    PASSWORD_RESET_REQUEST_PER_EMAIL: { windowMS: DAY_MS, maxRequests: 5 },
    PASSWORD_RESET_ATTEMPT_PER_EMAIL: { windowMS: DAY_MS, maxRequests: 10 },
    SIGN_UP_PER_IP: { windowMS: HOUR_MS, maxRequests: 10 },
    LOGIN_PER_IP: { windowMS: HOUR_MS, maxRequests: 10 },
    READ_PER_USER: { windowMS: MINUTE_MS, maxRequests: 240 },
    HEAVY_READ_PER_USER: { windowMS: MINUTE_MS, maxRequests: 60 },
    ACTION_PER_USER: { windowMS: MINUTE_MS, maxRequests: 120 },
    MARKET_WRITE_PER_USER: { windowMS: MINUTE_MS, maxRequests: 60 },
    PROFILE_UPDATE_PER_USER: { windowMS: HOUR_MS, maxRequests: 4 },
    ACCOUNT_DELETE_PER_USER: { windowMS: HOUR_MS, maxRequests: 5 },
    ADMIN_READ_PER_USER: { windowMS: MINUTE_MS, maxRequests: 120 },
    ADMIN_WRITE_PER_USER: { windowMS: MINUTE_MS, maxRequests: 30 },
} as const;

export const INVENTORY = {
    DEFAULT_MAX_SPACE: 25,
    BOUGHT_MAX_SPACE: SLOT_PRICE.maxSlots,
    SPACE_INCREASE_STEP: INVENTORY_SPACE_STEP,
} as const;

export const TASK = {
    MAX_ACTIONS: 20,
    BASE_CYCLE_SECONDS: 5,
    MAX_AWAY_TIME_MS: HOUR_MS * 48,
    EXPIRE_OVERDUE_INTERVAL_MS: MINUTE_MS,
    EXPIRE_OVERDUE_BATCH_SIZE: 100,
} as const;

export const MARKET = {
    LISTING_DURATION_MS: 24 * HOUR_MS * 7,
    SETTLE_EXPIRED_LISTINGS_INTERVAL_MS: MINUTE_MS,
    PRICE_HISTORY_CACHE_TTL_MS: MINUTE_MS,
    MARKET_STATS_CACHE_TTL_MS: MINUTE_MS,
    MATCH_BATCH_SIZE: 20,
    RECENT_TRADE_LIMIT: 30,
} as const;

export const LEADERBOARD = {
    SIZE: 100,
} as const;

export const CACHE = {
    DEFAULT_MAX_ENTRIES: 1000,
} as const;

export const NOTIFICATION = {
    PERSONAL_TTL_MS: 30 * DAY_MS,
    CLEANUP_INTERVAL_MS: HOUR_MS,
    PUSH_INTERVAL_MS: 5_000,
    PUSH_BATCH_SIZE: 200,
    PUSH_MAX_AGE_MS: 15 * 60_000,
} as const;

export const LOTTERY = {
    houseFee: 0.3,
    maxUserTickets: 1000,
    ticketPrice: 10000,
    historySize: 10,
} as const;

export const LOTTERY_CREATION_DATA = () => ({
    maxUserTickets: LOTTERY.maxUserTickets,
    ticketPrice: LOTTERY.ticketPrice,
    houseFee: LOTTERY.houseFee,
    drawTime: new Date(Date.now() + DAY_MS * 6.5)
})

export const ECONOMY = {
    AGGREGATE_INTERVAL_MS: 15 * MINUTE_MS,
    AGGREGATE_LOCK_KEY: 724_101,
} as const;

export const TRANSACTION = {
    MAX_ATTEMPTS: 3,
    RETRY_BASE_DELAY_MS: 20,
} as const;

export const LOGGING = {
    SLOW_REQUEST_MS: 1000,
    REQUEST_ID_HEADER: "X-Request-Id",
} as const;
