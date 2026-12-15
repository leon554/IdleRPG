import type { Lottery } from "@idlerpg/shared/src/gameData/types.js";
import { db } from "../../db/index.js";
import type { Connection } from "../../types/db.js";
import { lottery, lotteryEntry, users } from "../../db/schema.js";
import { and, asc, desc, eq, getTableColumns, inArray, isNotNull, isNull, lte, sql, sum } from "drizzle-orm";
import { firstOrNull } from "../../db/helpers.js";


export async function createLottery(lotteryData: Omit<Lottery, "id">, conn: Connection = db){
    await conn.insert(lottery).values({
        maxUserTickets: lotteryData.maxUserTickets,
        ticketPrice: lotteryData.ticketPrice,
        houseFee: lotteryData.houseFee,
        drawTime: lotteryData.drawTime,
    })
}

export async function getPendingLotteries(conn: Connection = db){
    return await conn.select().from(lottery).where(and(lte(lottery.drawTime, sql`now()`), isNull(lottery.drawnAt))).for("update")
}

export async function getLottery(lotteryId: string, conn: Connection = db){
    return firstOrNull(await conn.select().from(lottery).where(eq(lottery.id, lotteryId)).for("share"))
}

export async function getOpenLottery(conn: Connection = db){
    return firstOrNull(await conn.select().from(lottery).where(isNull(lottery.drawnAt)).orderBy(asc(lottery.drawTime)).limit(1))
}

export async function getRecentDrawnLotteries(limit: number, conn: Connection = db){
    return await conn
        .select({ ...getTableColumns(lottery), winnerName: users.userName })
        .from(lottery)
        .leftJoin(users, eq(users.id, lottery.winnerId))
        .where(and(isNotNull(lottery.drawnAt), isNotNull(lottery.winningAmount)))
        .orderBy(desc(lottery.drawnAt))
        .limit(limit)
}

export async function addTickets(userId: string, lotteryId: string, amount: number, maxUserTickets: number, conn: Connection = db){
    return firstOrNull(await conn
        .insert(lotteryEntry)
        .values({ userId, lotteryId, tickets: amount })
        .onConflictDoUpdate({
            target: [lotteryEntry.userId, lotteryEntry.lotteryId],
            set: { tickets: sql`${lotteryEntry.tickets} + ${amount}` },
            setWhere: sql`${lotteryEntry.tickets} + ${amount} <= ${maxUserTickets}`,
        })
        .returning())
}

export async function getUserTicketsByLottery(userId: string, lotteryIds: string[], conn: Connection = db){
    const tickets = new Map(lotteryIds.map((id) => [id, 0]))
    if (lotteryIds.length === 0) return tickets

    const rows = await conn
        .select({ lotteryId: lotteryEntry.lotteryId, tickets: lotteryEntry.tickets })
        .from(lotteryEntry)
        .where(and(eq(lotteryEntry.userId, userId), inArray(lotteryEntry.lotteryId, lotteryIds)))

    for (const row of rows) tickets.set(row.lotteryId, row.tickets)
    return tickets
}

export async function getTotalTicketsByLottery(lotteryIds: string[], conn: Connection = db){
    const totals = new Map(lotteryIds.map((id) => [id, 0]))
    if (lotteryIds.length === 0) return totals

    const rows = await conn
        .select({
            lotteryId: lotteryEntry.lotteryId,
            totalTickets: sum(lotteryEntry.tickets).mapWith(Number),
        })
        .from(lotteryEntry)
        .where(inArray(lotteryEntry.lotteryId, lotteryIds))
        .groupBy(lotteryEntry.lotteryId)

    for (const row of rows) totals.set(row.lotteryId, row.totalTickets)
    return totals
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

export async function setWinner(lotteryId: string, winnerId: string, winningAmount: number, totalTickets: number, prizePool: number, conn: Connection = db){
    return firstOrNull(await conn
        .update(lottery)
        .set({ winnerId, winningAmount, totalTickets, prizePool, drawnAt: sql`now()` })
        .where(and(eq(lottery.id, lotteryId), isNull(lottery.drawnAt)))
        .returning())
}

export async function closeLottery(lotteryId: string, conn: Connection = db){
    return firstOrNull(await conn
        .update(lottery)
        .set({ totalTickets: 0, prizePool: 0, drawnAt: sql`now()` })
        .where(and(eq(lottery.id, lotteryId), isNull(lottery.drawnAt)))
        .returning())
}
