import { TRANSACTION } from "../constants.js";
import type { Connection, Tx } from "../types/db.js";
import { hasPgErrorCode, pgErrorCode } from "./helpers.js";
import { db } from "./index.js";
import { getLogger } from "../logging/requestContext.js";

const SERIALIZATION_FAILURE = "40001";
const DEADLOCK_DETECTED = "40P01";
const RETRYABLE_CODES: ReadonlySet<string> = new Set([SERIALIZATION_FAILURE, DEADLOCK_DETECTED]);

type TransactionConfig = NonNullable<Parameters<typeof db.transaction>[1]>;

type TransactionOptions = TransactionConfig & { conn?: Connection };

export const isRetryableTransactionError = (err: unknown) => hasPgErrorCode(err, RETRYABLE_CODES);

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const retryDelayMs = (attempt: number) => TRANSACTION.RETRY_BASE_DELAY_MS * 2 ** (attempt - 1) * (0.5 + Math.random());

export async function withTransaction<T>(fn: (tx: Tx) => Promise<T>, { conn = db, ...config }: TransactionOptions = {}): Promise<T> {
    if (conn !== db) return conn.transaction(fn, config);

    for (let attempt = 1; ; attempt++) {
        try {
            return await db.transaction(fn, config);
        } catch (err) {
            if (attempt >= TRANSACTION.MAX_ATTEMPTS || !isRetryableTransactionError(err)) throw err;
            const delayMs = retryDelayMs(attempt);
            getLogger().warn({ code: pgErrorCode(err), attempt, delayMs: Math.round(delayMs) }, "retrying transaction");
            await sleep(delayMs);
        }
    }
}
