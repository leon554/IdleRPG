import { sql } from "drizzle-orm";
import type { Connection } from "../types/db.js";

export function firstOrNull<T>(rows: T[]): T | null {
    return rows.length > 0 ? rows[0] : null;
}

export async function lockUser(userId: string, conn: Connection) {
    await conn.execute(sql`select pg_advisory_xact_lock(hashtext(${userId}))`);
}

type PgError = { code?: string; constraint?: string };

function pgErrors(err: unknown): PgError[] {
    const e = err as (PgError & { cause?: PgError }) | null | undefined;
    return [e, e?.cause].filter((candidate): candidate is PgError => candidate != null);
}

export function pgErrorCode(err: unknown): string | undefined {
    return pgErrors(err).find((pg) => pg.code !== undefined)?.code;
}

export function hasPgErrorCode(err: unknown, codes: ReadonlySet<string>): boolean {
    return pgErrors(err).some((pg) => pg.code !== undefined && codes.has(pg.code));
}

export function isUniqueViolation(err: unknown, constraint?: string): boolean {
    return pgErrors(err).some(
        (pg) => pg.code === "23505" && (constraint === undefined || pg.constraint === constraint),
    );
}
