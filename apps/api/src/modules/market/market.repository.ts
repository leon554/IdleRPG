import type { MarketOrder, Trade } from "@idlerpg/shared";
import type { Connection } from "../../types/db.js";
import { db } from "../../db/index.js";
import { equipment, marketListing, rarity, resources, trades, users } from "../../db/schema.js";
import { and, eq, gte, inArray, lte, sql } from "drizzle-orm";
import { firstOrNull } from "../../db/helpers.js";


export async function createMarketListing(userId: string, orderInfo: MarketOrder, conn: Connection = db){
    await conn.insert(marketListing)
        .values({
            userId: userId,
            orderType: orderInfo.orderType,
            resourceId: orderInfo.resourceId,
            equipmentId: orderInfo.equipmentId,
            rarityId: orderInfo.rarityId,
            originalQuantity: orderInfo.quantity,
            quantity: orderInfo.quantity,
            unitPrice: orderInfo.unitPrice,
            status: "active",
            listedAt: new Date(),
            expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 48)
        })
}

export async function findListing(listingId: string, conn: Connection = db){
    const listing = await conn.select().from(marketListing).where(eq(marketListing.id, listingId)).for("update")
    return firstOrNull(listing)
}

export async function getAllListings(conn: Connection = db){
    return conn
        .select({
            id: marketListing.id,
            userId: marketListing.userId,
            userName: users.userName,
            orderType: marketListing.orderType,
            equipment: equipment,
            resource: resources,
            rarity: rarity,
            originalQuantity: marketListing.originalQuantity,
            quantity: marketListing.quantity,
            unitPrice: marketListing.unitPrice,
            listedAt: marketListing.listedAt,
            expiresAt: marketListing.expiresAt
        })
        .from(marketListing)
        .innerJoin(users, eq(users.id, marketListing.userId))
        .innerJoin(rarity, eq(rarity.id, marketListing.rarityId))
        .leftJoin(resources, eq(marketListing.resourceId, resources.id))
        .leftJoin(equipment, eq(marketListing.equipmentId, equipment.id))
        .where(and(
            gte(marketListing.expiresAt, new Date()),
            eq(marketListing.status, "active")
        ))   
}

export async function fillListing(listingId: string, quantity: number, conn: Connection = db): Promise<number | null> {
    const rows = await conn.update(marketListing)
        .set({
            quantity: sql`${marketListing.quantity} - ${quantity}`,
            status: sql`case when ${marketListing.quantity} - ${quantity} = 0 then 'filled' else ${marketListing.status} end`,
        })
        .where(and(eq(marketListing.id, listingId), gte(marketListing.quantity, quantity)))
        .returning({ remaining: marketListing.quantity });
    return firstOrNull(rows)?.remaining ?? null;
}

export async function deleteListing(listingId: string, conn: Connection = db){
    await conn.delete(marketListing)
       .where(eq(marketListing.id, listingId))
}

export async function createTrade(tradeInfo: Trade, conn: Connection = db) {
    await conn.insert(trades)
        .values({
            ...tradeInfo,
            tradedAt: new Date()
        })
}

// Trades for one item + rarity grouped into fixed time buckets, oldest first. Filtering on `= itemId`
// (never IS NULL) lets Postgres use the partial history index, and that index also holds unitPrice and
// quantity, so this is an index-only scan.
export async function getPriceHistory(
    item: { kind: "resource" | "equipment"; id: string },
    rarityId: string,
    from: Date | null,
    bucketMs: number,
    conn: Connection = db,
) {
    const itemColumn = item.kind === "resource" ? trades.resourceId : trades.equipmentId;
    // Inlined rather than a bind parameter: select, group by and order by must be the identical expression,
    // and each ${param} becomes a separate $n that Postgres won't treat as equal. bucketMs comes from the
    // server's own range table, never from the request.
    const seconds = Math.trunc(bucketMs / 1000);
    if (!Number.isSafeInteger(seconds) || seconds <= 0) throw new Error(`Invalid price history bucket: ${bucketMs}ms`);
    const bucket = sql`date_bin(${sql.raw(`interval '${seconds} seconds'`)}, ${trades.tradedAt}, timestamptz '2000-01-01')`;

    return conn
        .select({
            bucket: sql<Date>`${bucket}`.mapWith(trades.tradedAt),   // timestamptz → Date
            avg: sql<number>`(sum(${trades.unitPrice} * ${trades.quantity})::float8 / sum(${trades.quantity}))`.mapWith(Number),
            low: sql<number>`min(${trades.unitPrice})`.mapWith(Number),
            high: sql<number>`max(${trades.unitPrice})`.mapWith(Number),
            volume: sql<number>`sum(${trades.quantity})`.mapWith(Number),
            trades: sql<number>`count(*)`.mapWith(Number),
        })
        .from(trades)
        .where(and(
            eq(itemColumn, item.id),
            eq(trades.rarityId, rarityId),
            from ? gte(trades.tradedAt, from) : undefined,
        ))
        .groupBy(bucket)
        .orderBy(bucket);
}

export async function lockExpiredListings(limit: number, conn: Connection = db) {
    return conn.select().from(marketListing)
        .where(and(eq(marketListing.status, "active"), lte(marketListing.expiresAt, sql`now()`)))
        .orderBy(marketListing.expiresAt)
        .limit(limit)
        .for("update", { skipLocked: true });
}

export async function markListingsExpired(listingIds: string[], conn: Connection = db) {
    if (listingIds.length === 0) return;
    await conn.update(marketListing)
        .set({ status: "expired", collectedAt: new Date() })
        .where(and(inArray(marketListing.id, listingIds), eq(marketListing.status, "active")));
}
