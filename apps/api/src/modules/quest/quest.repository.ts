import { and, eq, isNull, sql } from "drizzle-orm";
import { db } from "../../db/index.js";
import { firstOrNull } from "../../db/helpers.js";
import { questProgress } from "../../db/schema.js";
import type { Connection } from "../../types/db.js";

const columns = { questId: questProgress.questId, progress: questProgress.progress, claimedAt: questProgress.claimedAt };

export async function findQuestProgress(userId: string, conn: Connection = db) {
    return conn.select(columns).from(questProgress).where(eq(questProgress.userId, userId));
}

export async function findQuestProgressForUpdate(userId: string, questId: string, conn: Connection = db) {
    const rows = await conn
        .select(columns)
        .from(questProgress)
        .where(and(eq(questProgress.userId, userId), eq(questProgress.questId, questId)))
        .for("update");
    return firstOrNull(rows);
}

export async function addStepProgress(userId: string, questId: string, stepId: string, amount: number, cap: number, conn: Connection = db) {
    const current = sql`coalesce((${questProgress.progress} ->> ${stepId})::int, 0)`;
    await conn
        .insert(questProgress)
        .values({ userId, questId, progress: { [stepId]: Math.min(amount, cap) } })
        .onConflictDoUpdate({
            target: [questProgress.userId, questProgress.questId],
            set: { progress: sql`${questProgress.progress} || jsonb_build_object(${stepId}::text, least(${current} + ${amount}, ${cap}))` },
            setWhere: isNull(questProgress.claimedAt),
        });
}

export async function markClaimed(userId: string, questId: string, conn: Connection = db) {
    await conn
        .update(questProgress)
        .set({ claimedAt: new Date() })
        .where(and(eq(questProgress.userId, userId), eq(questProgress.questId, questId)));
}
