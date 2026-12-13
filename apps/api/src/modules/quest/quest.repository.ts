import { and, eq, inArray, isNull, sql } from "drizzle-orm";
import type { QuestCounters, QuestDef } from "@idlerpg/shared";
import { db } from "../../db/index.js";
import { quests, userStats } from "../../db/schema.js";
import type { Connection } from "../../types/db.js";
import { firstOrNull } from "../../db/helpers.js";
import type { DrizzleQuest } from "./quest.types.js";

export async function getQuests(userId: string, conn: Connection = db): Promise<DrizzleQuest[]>{
    return conn.select().from(quests).where(eq(quests.userId, userId)) 
}
export async function getQuestIds(userId: string, conn: Connection = db) {
  const rows = await conn
    .select({ id: quests.questId })
    .from(quests)
    .where(eq(quests.userId, userId));

  return rows.map((r) => r.id);
}
export async function getQuest(userId: string, questId: string, conn: Connection = db){
    return firstOrNull(await conn.select().from(quests).where(and(eq(quests.questId, questId), eq(quests.userId, userId))))
}

export async function getUserStats(userId: string, conn: Connection = db){
    return firstOrNull(await conn.select().from(userStats).where(eq(userStats.userId, userId)))
}

export async function incrementUserStats(userId: string, increments: QuestCounters, conn: Connection = db) {
    const delta: QuestCounters = Object.fromEntries(Object.entries(increments).filter(([, amount]) => (amount ?? 0) > 0));
    if (Object.keys(delta).length === 0) return;

    await conn
        .insert(userStats)
        .values({ userId, progress: delta })
        .onConflictDoUpdate({
            target: userStats.userId,
            set: {
                progress: sql`${userStats.progress} || (
                    select jsonb_object_agg(d.key, coalesce((${userStats.progress} ->> d.key)::bigint, 0) + d.value::bigint)
                    from jsonb_each_text(${JSON.stringify(delta)}::jsonb) as d
                )`,
            },
        });
}

export async function addQuest(userId: string, questId: string, baseline: QuestCounters, conn: Connection = db){
    return conn.insert(quests).values({
        userId: userId,
        questId: questId,
        questStartProgress: baseline
    })
}
export async function addQuests(userId: string, questId: string[], baseline: QuestCounters, conn: Connection = db): Promise<DrizzleQuest[]>{
    return conn.insert(quests).values(questId.map(q => ({
        userId: userId,
        questId: q,
        questStartProgress: baseline
    }))).onConflictDoNothing().returning()
}

export async function markQuestsCompleted(userId: string, questsToComplete: DrizzleQuest[], conn: Connection = db): Promise<DrizzleQuest[]> {
    const questIds = questsToComplete.map((q) => q.questId);
    if (questIds.length === 0) return [];

    return conn
        .update(quests)
        .set({ completedAt: sql`now()` })
        .where(and(eq(quests.userId, userId), inArray(quests.questId, questIds), isNull(quests.completedAt)))
        .returning();
}

export async function markQuestsClaimed(userId: string, questsToClaim: DrizzleQuest[], conn: Connection = db): Promise<DrizzleQuest[]> {
    const questIds = questsToClaim.map((q) => q.questId);
    if (questIds.length === 0) return [];

    return conn
        .update(quests)
        .set({ claimedAt: sql`now()` })
        .where(and(eq(quests.userId, userId), inArray(quests.questId, questIds), isNull(quests.claimedAt)))
        .returning();
}
