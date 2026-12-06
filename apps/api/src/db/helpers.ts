import { sql } from "drizzle-orm";
import type { Connection } from "../types/db.js";

export function firstOrNull<T>(rows: T[]): T | null {
    return rows.length > 0 ? rows[0] : null;
}

export async function lockUser(userId: string, conn: Connection) {
    await conn.execute(sql`select pg_advisory_xact_lock(hashtext(${userId}))`);
}

export function isUniqueViolation(err: unknown, constraint?: string): boolean {
    type PgError = { code?: string; constraint?: string };
    const e = err as PgError & { cause?: PgError };
    return [e, e?.cause].some(
        (pg) => pg?.code === "23505" && (constraint === undefined || pg.constraint === constraint),
    );
}
