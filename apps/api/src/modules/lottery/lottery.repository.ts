import { db } from "../../db/index.js";
import type { Connection } from "../../types/db.js";
import { lottery, lotteryEntry } from "../../db/schema.js";
import { and, eq, inArray, isNull, sql } from "drizzle-orm";
import { firstOrNull } from "../../db/helpers.js";

export async function getOpenLotteriesForUpdate(conn: Connection = db){
    return await conn.select().from(lottery).where(isNull(lottery.drawnAt)).for("update")
}

export async function getLotteryEntries(lotteryIds: string[], conn: Connection = db){
    const grouped = new Map(lotteryIds.map((id) => [id, [] as (typeof lotteryEntry.$inferSelect)[]]))
    if (lotteryIds.length === 0) return grouped

    const entries = await conn
        .select()
        .from(lotteryEntry)
        .where(inArray(lotteryEntry.lotteryId, lotteryIds))

    for (const entry of entries) grouped.get(entry.lotteryId)?.push(entry)
    return grouped
}

export async function closeLottery(lotteryId: string, conn: Connection = db){
    return firstOrNull(await conn
        .update(lottery)
        .set({ totalTickets: 0, prizePool: 0, drawnAt: sql`now()` })
        .where(and(eq(lottery.id, lotteryId), isNull(lottery.drawnAt)))
        .returning())
}
