import type { MarketOrder, OrderType, Trade } from "@idlerpg/shared";
import type { ListingItem } from "./market.types.js";
import type { Connection } from "../../types/db.js";
import { db } from "../../db/index.js";
import { equipment, marketListing, rarity, resources, trades, users } from "../../db/schema.js";
import { equipmentColumns } from "../../db/columns.js";
import { and, eq, gt, gte, inArray, isNull, lte, ne, or, sql, asc, desc, type SQL } from "drizzle-orm";
import { firstOrNull } from "../../db/helpers.js";
import { MARKET } from "../../constants.js";
import { alias } from "drizzle-orm/pg-core";


export async function createMarketListing(userId: string, orderInfo: MarketOrder, targetUserId: string | null, conn: Connection = db): Promise<string> {
    const [row] = await conn.insert(marketListing)
        .values({
            userId: userId,
            targetUserId,
            orderType: orderInfo.orderType,
            resourceId: orderInfo.resourceId,
            equipmentId: orderInfo.equipmentId,
            rarityId: orderInfo.rarityId,
            originalQuantity: orderInfo.quantity,
            quantity: orderInfo.quantity,
            unitPrice: orderInfo.unitPrice,
            status: "active",
            listedAt: new Date(),
            expiresAt: new Date(Date.now() + MARKET.LISTING_DURATION_MS)
        })
        .returning({ id: marketListing.id })
    return row.id
}

export async function findListing(listingId: string, conn: Connection = db){
    const listing = await conn.select().from(marketListing).where(eq(marketListing.id, listingId)).for("update")
    return firstOrNull(listing)
}

const isActiveListing = and(eq(marketListing.status, "active"), gt(marketListing.expiresAt, sql`now()`));
const isPublicListing = isNull(marketListing.targetUserId);

const visibleTo = (viewerId: string) =>
    or(isPublicListing, eq(marketListing.targetUserId, viewerId), eq(marketListing.userId, viewerId));

export async function findUserByUsername(userName: string, conn: Connection = db) {
    const rows = await conn.select({ id: users.id, userName: users.userName })
        .from(users)
        .where(eq(sql`lower(${users.userName})`, userName.toLowerCase()))
        .limit(1);
    return firstOrNull(rows);
}

export async function findUserName(userId: string, conn: Connection = db) {
    const rows = await conn.select({ userName: users.userName }).from(users).where(eq(users.id, userId)).limit(1);
    return firstOrNull(rows)?.userName ?? null;
}

const matchesItem = (item: ListingItem) =>
    item.kind === "equipment" ? eq(marketListing.equipmentId, item.id) : eq(marketListing.resourceId, item.id);

type ActiveListingFilter = { userId?: string; targetUserId?: string; viewerId?: string; item?: ListingItem; rarityId?: string };

const targetUser = alias(users, "targetUser");

export async function findActiveListings(filter: ActiveListingFilter, conn: Connection = db){
    return conn
        .select({
            id: marketListing.id,
            userId: marketListing.userId,
            userName: users.userName,
            orderType: marketListing.orderType,
            equipment: equipmentColumns,
            resource: resources,
            rarity: rarity,
            originalQuantity: marketListing.originalQuantity,
            quantity: marketListing.quantity,
            unitPrice: marketListing.unitPrice,
            listedAt: marketListing.listedAt,
            expiresAt: marketListing.expiresAt,
            targetUserId: marketListing.targetUserId,
            targetUserName: targetUser.userName,
        })
        .from(marketListing)
        .innerJoin(users, eq(users.id, marketListing.userId))
        .leftJoin(targetUser, eq(targetUser.id, marketListing.targetUserId))
        .innerJoin(rarity, eq(rarity.id, marketListing.rarityId))
        .leftJoin(resources, eq(marketListing.resourceId, resources.id))
        .leftJoin(equipment, eq(marketListing.equipmentId, equipment.id))
        .where(and(
            isActiveListing,
            filter.userId ? eq(marketListing.userId, filter.userId) : undefined,
            filter.targetUserId ? eq(marketListing.targetUserId, filter.targetUserId) : undefined,
            filter.viewerId ? visibleTo(filter.viewerId) : undefined,
            filter.item ? matchesItem(filter.item) : undefined,
            filter.rarityId ? eq(marketListing.rarityId, filter.rarityId) : undefined,
        ))
        .orderBy(desc(marketListing.listedAt), asc(marketListing.id))
}

export async function findMarketSummaryRows(conn: Connection = db){
    return conn
        .select({
            orderType: marketListing.orderType,
            resource: { id: resources.id, name: resources.itemName },
            equipment: { id: equipment.id, name: equipment.name },
            rarity: rarity,
            lowestPrice: sql<number>`min(${marketListing.unitPrice})`.mapWith(Number),
            highestPrice: sql<number>`max(${marketListing.unitPrice})`.mapWith(Number),
            quantity: sql<number>`sum(${marketListing.quantity})`.mapWith(Number),
            listings: sql<number>`count(*)`.mapWith(Number),
        })
        .from(marketListing)
        .innerJoin(rarity, eq(rarity.id, marketListing.rarityId))
        .leftJoin(resources, eq(marketListing.resourceId, resources.id))
        .leftJoin(equipment, eq(marketListing.equipmentId, equipment.id))
        .where(and(isActiveListing, isPublicListing))
        .groupBy(marketListing.orderType, rarity.id, resources.id, equipment.id)
}

const BEST_PRICE_FIRST = {
    sell: [asc(marketListing.unitPrice), asc(marketListing.listedAt), asc(marketListing.id)],
    buy: [desc(marketListing.unitPrice), asc(marketListing.listedAt), asc(marketListing.id)],
} satisfies Record<OrderType, SQL[]>;

const ACCEPTABLE_PRICE = {
    sell: (limit: number) => lte(marketListing.unitPrice, limit),
    buy: (limit: number) => gte(marketListing.unitPrice, limit),
} satisfies Record<OrderType, (limit: number) => SQL>;

type MatchableOrder = Pick<MarketOrder, "rarityId"> & { unitPrice?: number };

export async function lockMatchingListings(
    side: OrderType,
    item: ListingItem,
    order: MatchableOrder,
    excludeUserId: string,
    limit: number,
    conn: Connection,
) {
    return conn
        .select({ id: marketListing.id, quantity: marketListing.quantity, unitPrice: marketListing.unitPrice })
        .from(marketListing)
        .where(and(
            eq(marketListing.orderType, side),
            isActiveListing,
            isPublicListing,
            matchesItem(item),
            eq(marketListing.rarityId, order.rarityId),
            ne(marketListing.userId, excludeUserId),
            order.unitPrice === undefined ? undefined : ACCEPTABLE_PRICE[side](order.unitPrice),
        ))
        .orderBy(...BEST_PRICE_FIRST[side])
        .limit(limit)
        .for("update", { skipLocked: true });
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

export async function markListingCancelled(listingId: string, conn: Connection = db){
    await conn.update(marketListing)
       .set({ status: "cancelled", collectedAt: new Date() })
       .where(and(eq(marketListing.id, listingId), eq(marketListing.status, "active")))
}

export async function createTrade(tradeInfo: Trade, conn: Connection = db) {
    await conn.insert(trades)
        .values({
            ...tradeInfo,
            tradedAt: new Date()
        })
}

export async function getPriceHistory(item: ListingItem, rarityId: string, from: Date | null, bucketMs: number, conn: Connection = db,) {
    const itemColumn = item.kind === "resource" ? trades.resourceId : trades.equipmentId;
    const seconds = Math.trunc(bucketMs / 1000);
    if (!Number.isSafeInteger(seconds) || seconds <= 0) throw new Error(`Invalid price history bucket: ${bucketMs}ms`);
    const bucket = sql`date_bin(${sql.raw(`interval '${seconds} seconds'`)}, ${trades.tradedAt}, timestamptz '2000-01-01')`;

    return conn
        .select({
            bucket: sql<Date>`${bucket}`.mapWith(trades.tradedAt),
            avg: sql<number>`(sum(${trades.unitPrice} * ${trades.quantity})::float8 / sum(${trades.quantity}))`.mapWith(Number),
            low: sql<number>`min(${trades.unitPrice})`.mapWith(Number),
            high: sql<number>`max(${trades.unitPrice})`.mapWith(Number),
            volume: sql<number>`sum(${trades.quantity} * ${trades.unitPrice})`.mapWith(Number),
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


export async function getMarketStats(conn: Connection = db) {
    const [stats] = await conn
        .select({
            goldCount: sql<number>`coalesce(sum(${trades.quantity} * ${trades.unitPrice}), 0)`.mapWith(Number),
            itemCount: sql<number>`coalesce(sum(${trades.quantity}), 0)`.mapWith(Number),
            tradeCount: sql<number>`count(*)`.mapWith(Number),
        })
        .from(trades)
        .where(gte(trades.tradedAt, sql`now() - interval '1 day'`));

    return stats;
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

const tradeMatchesItem = (item: ListingItem) =>
    item.kind === "equipment" ? eq(trades.equipmentId, item.id) : eq(trades.resourceId, item.id);

const seller = alias(users, "seller");
const buyer = alias(users, "buyer");

export async function getRecentTrades(item: ListingItem, rarityId: string, limit: number, conn: Connection = db) {
    return conn
        .select({
            id: trades.id,
            listingId: trades.listingId,
            sellerUsername: seller.userName,
            buyerUsername: buyer.userName,
            equipmentId: trades.equipmentId,
            resourceId: trades.resourceId,
            rarityId: trades.rarityId,
            unitPrice: trades.unitPrice,
            quantity: trades.quantity,
            tradedAt: trades.tradedAt,
            wasPrivate: trades.wasPrivate,
        })
        .from(trades)
        .leftJoin(seller, eq(seller.id, trades.sellerId))
        .leftJoin(buyer, eq(buyer.id, trades.buyerId))
        .where(and(tradeMatchesItem(item), eq(trades.rarityId, rarityId)))
        .orderBy(desc(trades.tradedAt))
        .limit(limit);
}

const idsOfKind = (items: ListingItem[], kind: ListingItem["kind"]) => items.filter((item) => item.kind === kind).map((item) => item.id);

const tradeMatchesAnyItem = (items: ListingItem[]) =>
    or(inArray(trades.resourceId, idsOfKind(items, "resource")), inArray(trades.equipmentId, idsOfKind(items, "equipment")));

function tradedBefore(tradeId: string, conn: Connection) {
    const cursorTrade = alias(trades, "cursorTrade");
    const position = conn
        .select({ tradedAt: cursorTrade.tradedAt, id: cursorTrade.id })
        .from(cursorTrade)
        .where(eq(cursorTrade.id, tradeId));
    return sql`(${trades.tradedAt}, ${trades.id}) < (${position})`;
}

type PlayerTradesFilter = { userId: string; items?: ListingItem[]; cursor?: string; limit: number };

export async function findPlayerTrades({ userId, items, cursor, limit }: PlayerTradesFilter, conn: Connection = db) {
    return conn
        .select({
            id: trades.id,
            sellerId: trades.sellerId,
            sellerName: seller.userName,
            buyerName: buyer.userName,
            resourceId: trades.resourceId,
            equipmentId: trades.equipmentId,
            itemName: sql<string>`coalesce(${resources.itemName}, ${equipment.name})`,
            rarity: rarity,
            quantity: trades.quantity,
            unitPrice: trades.unitPrice,
            wasPrivate: trades.wasPrivate,
            tradedAt: trades.tradedAt,
        })
        .from(trades)
        .innerJoin(rarity, eq(rarity.id, trades.rarityId))
        .leftJoin(resources, eq(resources.id, trades.resourceId))
        .leftJoin(equipment, eq(equipment.id, trades.equipmentId))
        .leftJoin(seller, eq(seller.id, trades.sellerId))
        .leftJoin(buyer, eq(buyer.id, trades.buyerId))
        .where(and(
            or(eq(trades.sellerId, userId), eq(trades.buyerId, userId)),
            items ? tradeMatchesAnyItem(items) : undefined,
            cursor ? tradedBefore(cursor, conn) : undefined,
        ))
        .orderBy(desc(trades.tradedAt), desc(trades.id))
        .limit(limit);
}
