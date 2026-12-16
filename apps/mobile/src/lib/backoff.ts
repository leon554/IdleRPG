export type BackoffOptions = {
    baseMs: number;
    maxMs: number;
    factor?: number;
    jitter?: number;
    random?: () => number;
};

export type BackoffFailure = {
    attempt: number;
    delayMs: number;
    retryAt: number;
    shouldNotify: boolean;
};

export type BackoffState = {
    failures: number;
    retryAt: number;
    halted: boolean;
    reason: string | null;
};

export type Backoff = {
    canAttempt: (now?: number) => boolean;
    fail: (reason?: string, minDelayMs?: number, now?: number) => BackoffFailure;
    halt: (reason?: string) => { shouldNotify: boolean };
    reset: () => void;
    getState: () => Readonly<BackoffState>;
};

export function backoffDelay(attempt: number, options: BackoffOptions): number {
    const { baseMs, maxMs, factor = 2, jitter = 0, random = Math.random } = options;
    const raw = Math.min(maxMs, baseMs * factor ** Math.max(0, attempt - 1));
    const spread = raw * jitter * (random() * 2 - 1);
    return Math.max(0, Math.round(raw + spread));
}

const INITIAL_STATE: BackoffState = { failures: 0, retryAt: 0, halted: false, reason: null };

export function createBackoff(options: BackoffOptions): Backoff {
    let state: BackoffState = { ...INITIAL_STATE };

    const isNewProblem = (reason: string | null) => state.failures === 0 || reason !== state.reason;

    return {
        canAttempt: (now = Date.now()) => !state.halted && now >= state.retryAt,

        fail: (reason, minDelayMs = 0, now = Date.now()) => {
            const key = reason ?? null;
            const shouldNotify = isNewProblem(key);
            const attempt = state.failures + 1;
            const delayMs = Math.max(minDelayMs, backoffDelay(attempt, options));
            state = { failures: attempt, retryAt: now + delayMs, halted: false, reason: key };
            return { attempt, delayMs, retryAt: state.retryAt, shouldNotify };
        },

        halt: (reason) => {
            const key = reason ?? null;
            const shouldNotify = isNewProblem(key);
            state = { ...state, failures: state.failures + 1, halted: true, reason: key };
            return { shouldNotify };
        },

        reset: () => {
            state = { ...INITIAL_STATE };
        },

        getState: () => state,
    };
}
