import { type Connection } from "../../types/db.js";
import { db } from "../../db/index.js";
import { withTransaction } from "../../db/transaction.js";
import type { CreateListingResult, MarketOrder, MarketStats, MarketSwapRequest, MarketSwapResult, OrderType, SwapFill } from "@idlerpg/shared";
import * as marketRepo from "./market.repository.js"
import * as inventoryService from "../inventory/inventory.service.js"
import * as notificationService from "../notification/notification.service.js"
import { badRequest, notFound } from "../../http/errors.js";
import { MARKET } from "../../constants.js";
import type{ ActiveListing, ItemFilters, MarketNotificationItem, MarketSideSummary, MarketSummary, PlayerTrade, PlayerTradePage, PriceHistory, PriceRange } from "@idlerpg/shared";
import type { ListingItem } from "./market.types.js";
import { EQUIPMENT, listingFee as calculateListingFee, matchesItemFilters, PRICE_RANGE_CONFIG, RARITIES, RESOURCES, routeSwap, SWAP_MAX_ORDERS } from "@idlerpg/shared";
import { Util } from "../../util/generalUtil/util.js";

type ItemQuery = { resourceId?: string | null; equipmentId?: string | null; rarityId: string };
type ListingRow = Awaited<ReturnType<typeof marketRepo.findActiveListings>>[number];
type FillResult = { listingId: string; filled: number; total: number; remainingQuantity: number };

const MATCHING_SIDE = { buy: "sell", sell: "buy" } as const satisfies Record<OrderType, OrderType>;

export async function createMarketListing(userId: string, orderInfo: MarketOrder, conn: Connection = db): Promise<CreateListingResult> {
    const item = parseItem(orderInfo);
    const target = await resolveTarget(userId, orderInfo.targetUsername, conn);

    const result = await withTransaction(async (tx) => {
        await inventoryService.takeGold(userId, calculateListingFee(orderInfo.unitPrice, orderInfo.quantity), { type: "market-listing-fee" }, tx)

        const filled = target ? 0 : await autoFillListing(userId, item, orderInfo, tx)
        const listed = orderInfo.quantity - filled
        if (listed === 0) return { filled, listed }

        const listingId = await marketRepo.createMarketListing(userId, { ...orderInfo, quantity: listed }, target?.id ?? null, tx)

        if (orderInfo.orderType === "sell") await takeItems(userId, item, orderInfo.rarityId, listed, tx)
        else await inventoryService.takeGold(userId, orderInfo.unitPrice * listed, { type: "market-escrow", refId: listingId }, tx)

        if (target) {
            await notificationService.notify(target.id, "market_private_offer", {
                listingId,
                orderType: orderInfo.orderType,
                item: notificationItem(orderInfo),
                fromUserName: (await marketRepo.findUserName(userId, tx)) ?? "",
                quantity: listed,
                unitPrice: orderInfo.unitPrice,
            }, tx);
        }

        return { filled, listed }
    }, { conn });

    if (result.filled > 0) priceHistoryCache.invalidatePrefix(priceHistoryKey(item, orderInfo.rarityId));
    return result;
}

async function resolveTarget(userId: string, targetUsername: string | null | undefined, conn: Connection) {
    if (!targetUsername) return null;
    const target = await marketRepo.findUserByUsername(targetUsername, conn);
    if (!target) throw notFound("target_user_not_found");
    if (target.id === userId) throw badRequest("cannot_target_self");
    return target;
}

async function autoFillListing(userId: string, item: ListingItem, order: MarketOrder, tx: Connection): Promise<number> {
    const side = MATCHING_SIDE[order.orderType]
    let filled = 0

    while (filled < order.quantity) {
        const batch = await marketRepo.lockMatchingListings(side, item, order, userId, MARKET.MATCH_BATCH_SIZE, tx)

        for (const listing of batch) {
            if (filled === order.quantity) break
            const units = Math.min(order.quantity - filled, listing.quantity)
            await fillListing(userId, listing.id, units, tx)
            filled += units
        }

        if (batch.length < MARKET.MATCH_BATCH_SIZE) break
    }
    return filled
}

function parseItem(query: ItemQuery): ListingItem {
    if (!query.resourceId && !query.equipmentId) throw badRequest("equipment_and_resource_both_null");
    if (query.resourceId && query.equipmentId) throw badRequest("equipment_and_resource_both_not_null");

    const item = itemOf(query);
    const known = item.kind === "resource" ? Object.hasOwn(RESOURCES, item.id) : Object.hasOwn(EQUIPMENT, item.id);
    if (!known || !Object.hasOwn(RARITIES, query.rarityId)) throw notFound("item_not_found");
    return item;
}

const itemOf = (row: { equipmentId?: string | null; resourceId?: string | null }): ListingItem =>
    row.equipmentId ? { kind: "equipment", id: row.equipmentId } : { kind: "resource", id: row.resourceId! };

const notificationItem = (row: { equipmentId: string | null; resourceId: string | null; rarityId: string }): MarketNotificationItem => {
    const { kind, id } = itemOf(row);
    return { type: kind, id, rarityId: row.rarityId };
};

function toActiveListing({ resource, equipment, ...base }: ListingRow): ActiveListing {
    if (resource) return { ...base, type: "resource", resource, equipment: null };
    if (equipment) return { ...base, type: "equipment", equipment, resource: null };
    throw new Error(`Market listing ${base.id} has neither a resource nor equipment`);
}

export async function getOrderBook(viewerId: string, query: ItemQuery): Promise<ActiveListing[]> {
    const item = parseItem(query);
    const rows = await marketRepo.findActiveListings({ item, rarityId: query.rarityId, viewerId });
    return rows.map(toActiveListing);
}

export async function getOffersForUser(userId: string): Promise<ActiveListing[]> {
    const rows = await marketRepo.findActiveListings({ targetUserId: userId });
    return rows.map(toActiveListing);
}

export async function getUserListings(userId: string): Promise<ActiveListing[]> {
    const rows = await marketRepo.findActiveListings({ userId });
    return rows.map(toActiveListing);
}

export async function getMarketSummary(): Promise<MarketSummary[]> {
    const rows = await marketRepo.findMarketSummaryRows();
    const summaries = new Map<string, MarketSummary>();

    for (const row of rows) {
        const source = row.resource ?? row.equipment;
        if (!source) continue;
        const type = row.resource ? "resource" : "equipment";
        const key = `${type}:${source.id}:${row.rarity.id}`;

        const summary = summaries.get(key) ?? { item: { type, id: source.id, name: source.name }, rarity: row.rarity, buy: null, sell: null };
        const side: MarketSideSummary = {
            bestPrice: row.orderType === "sell" ? row.lowestPrice : row.highestPrice,
            quantity: row.quantity,
            listings: row.listings,
        };
        summaries.set(key, { ...summary, [row.orderType]: side });
    }
    return [...summaries.values()];
}

export async function cancelMarketListing(userId: string, listingId: string, conn: Connection = db) {
    await withTransaction(async (tx) => {
        const listing = await marketRepo.findListing(listingId, tx)
        if (!listing || listing.userId !== userId) throw notFound("listing_not_found");
        if (listing.status !== "active") throw badRequest("listing_not_active");

        if(listing.quantity > 0 && listing.orderType == "buy"){
            await inventoryService.addGold(userId, listing.unitPrice * listing.quantity, { type: "market-escrow-refund", refId: listingId }, tx)
        }else if(listing.quantity > 0){
            await giveItems(userId, itemOf(listing), listing.rarityId, listing.quantity, tx)
        }

        await marketRepo.markListingCancelled(listingId, tx)
    }, { conn });
}

async function giveItems(userId: string, item: ListingItem, rarityId: string, amount: number, tx: Connection) {
    if (item.kind === "equipment") await inventoryService.addEquipment(userId, [{ equipmentId: item.id, rarityId, amount }], tx);
    else await inventoryService.addResources(userId, [{ resourceId: item.id, rarityId, amount }], tx);
}

async function takeItems(userId: string, item: ListingItem, rarityId: string, amount: number, tx: Connection) {
    if (item.kind === "equipment") await inventoryService.takeEquipment(userId, item.id, rarityId, amount, tx);
    else await inventoryService.takeResources(userId, [{ resourceId: item.id, rarityId, amount }], tx);
}

export async function fillListing(userId: string, listingId: string, amount: number, conn: Connection = db): Promise<FillResult> {
    const { result, historyKey } = await withTransaction(async (tx) => {
        const listing = await marketRepo.findListing(listingId, tx);  

        if (!listing) throw notFound("listing_not_found");
        if (listing.status !== "active" || listing.expiresAt <= new Date()) throw badRequest("listing_not_active");
        if (listing.userId === userId) throw badRequest("cannot_fill_own_listing");
        if (listing.targetUserId && listing.targetUserId !== userId) throw notFound("listing_not_found");
        if (amount > listing.quantity) throw badRequest("listing_does_not_have_enough_items", { available: listing.quantity });

        const item = itemOf(listing);
        const total = amount * listing.unitPrice;

        if (listing.orderType === "sell") {
            await inventoryService.assertRoomFor(userId, item.kind, item.id, tx);
            await inventoryService.takeGold(userId, total, { type: "market-purchase", refId: listingId }, tx);
            await inventoryService.addGold(listing.userId, total, { type: "market-sale", refId: listingId }, tx);
            await giveItems(userId, item, listing.rarityId, amount, tx);
        } else {
            await takeItems(userId, item, listing.rarityId, amount, tx);
            await giveItems(listing.userId, item, listing.rarityId, amount, tx);
            await inventoryService.addGold(userId, total, { type: "market-sale", refId: listingId }, tx);
        }


        const remaining = await marketRepo.fillListing(listingId, amount, tx);
        if (remaining === null) throw badRequest("listing_does_not_have_enough_items");

        await marketRepo.createTrade({
            listingId: listing.id,
            sellerId: listing.orderType === "buy" ? userId : listing.userId,
            buyerId: listing.orderType === "buy" ? listing.userId : userId,
            equipmentId: listing.equipmentId,
            resourceId: listing.resourceId,
            rarityId: listing.rarityId,
            unitPrice: listing.unitPrice,
            quantity: amount,
            wasPrivate: listing.targetUserId !== null,
        }, tx);

        await notificationService.notify(listing.userId, "market_order_filled", {
            listingId: listing.id,
            orderType: listing.orderType,
            item: notificationItem(listing),
            quantity: amount,
            unitPrice: listing.unitPrice,
            total,
            remainingQuantity: remaining,
        }, tx);

        return {
            result: { listingId, filled: amount, total, remainingQuantity: remaining },
            historyKey: priceHistoryKey(item, listing.rarityId),
        };
    }, { conn });

    priceHistoryCache.invalidatePrefix(historyKey);
    return result;
}

export async function swapItems(userId: string, request: MarketSwapRequest, conn: Connection = db): Promise<MarketSwapResult> {
    const from = parseItem(request.from);
    const to = parseItem(request.to);
    if (from.id === to.id && request.from.rarityId === request.to.rarityId) throw badRequest("swap_same_item");

    return withTransaction(async (tx) => {
        const [bids, asks] = await Promise.all([
            marketRepo.lockMatchingListings("buy", from, request.from, userId, SWAP_MAX_ORDERS, tx),
            marketRepo.lockMatchingListings("sell", to, request.to, userId, SWAP_MAX_ORDERS, tx),
        ]);

        const route = routeSwap({ bids, asks, amount: request.amount });
        if (!route.ok) throw badRequest(route.reason);
        if (route.output < request.minOutput) throw badRequest("swap_below_minimum", { output: route.output });

        await fillAll(userId, route.sellFills, tx);
        await inventoryService.takeGold(userId, route.fee, { type: "market-swap-fee" }, tx);
        await fillAll(userId, route.buyFills, tx);

        return { sold: request.amount, gross: route.gross, fee: route.fee, output: route.output, goldLeft: route.goldLeft };
    }, { conn });
}

async function fillAll(userId: string, fills: SwapFill[], tx: Connection) {
    for (const { listingId, units } of fills) await fillListing(userId, listingId, units, tx);
}

const priceHistoryCache = Util.createTtlCache<PriceHistory>(MARKET.PRICE_HISTORY_CACHE_TTL_MS);
const priceHistoryKey = (item: ListingItem, rarityId: string) => `${item.kind}:${item.id}:${rarityId}:`;

export async function getPriceHistory(query: { resourceId?: string; equipmentId?: string; rarityId: string; range: PriceRange }): Promise<PriceHistory> {
    const item = parseItem(query);

    const { lookbackMs, bucketMs } = PRICE_RANGE_CONFIG[query.range];

    return priceHistoryCache.get(priceHistoryKey(item, query.rarityId) + query.range, async () => {
        const from = lookbackMs === null ? null : new Date(Date.now() - lookbackMs);
        const rows = await marketRepo.getPriceHistory(item, query.rarityId, from, bucketMs);
        return {
            range: query.range,
            bucketMs,
            points: rows.map((r) => ({ ...r, bucket: r.bucket.toISOString() })),
        };
    });
}


const marketStatsCache = Util.createTtlCache<MarketStats>(MARKET.MARKET_STATS_CACHE_TTL_MS);
const marketStatsKey = "market-stats"
export async function getMarketStats(): Promise<MarketStats> {
    return marketStatsCache.get(marketStatsKey, async () => {
        const data = await marketRepo.getMarketStats();
        return data
    });
}

export async function settleExpiredListings(batchSize = 100): Promise<number> {
    let settled = 0;
    for (;;) {
        const count = await withTransaction(async (tx) => {
            const expired = await marketRepo.lockExpiredListings(batchSize, tx);

            for (const listing of expired) {
                if (listing.quantity <= 0) continue;
                const goldReturned = listing.orderType === "buy" ? listing.unitPrice * listing.quantity : 0;
                if (listing.orderType === "buy") {
                    await inventoryService.addGold(listing.userId, goldReturned, { type: "market-escrow-refund", refId: listing.id }, tx);
                } else {
                    await giveItems(listing.userId, itemOf(listing), listing.rarityId, listing.quantity, tx);
                }

                await notificationService.notify(listing.userId, "market_order_expired", {
                    listingId: listing.id,
                    orderType: listing.orderType,
                    item: notificationItem(listing),
                    originalQuantity: listing.originalQuantity,
                    unfilledQuantity: listing.quantity,
                    unitPrice: listing.unitPrice,
                    goldReturned,
                }, tx);
            }

            await marketRepo.markListingsExpired(expired.map((l) => l.id), tx);
            return expired.length;
        });

        settled += count;
        if (count < batchSize) return settled;
    }
}


export async function getRecentTrades(query: ItemQuery) {
    const item = parseItem(query);
    return await marketRepo.getRecentTrades(item, query.rarityId, MARKET.RECENT_TRADE_LIMIT)
}

const ALL_ITEMS = [
    ...Object.entries(RESOURCES).map(([id, { itemName }]) => ({ type: "resource" as const, id, name: itemName })),
    ...Object.entries(EQUIPMENT).map(([id, { name }]) => ({ type: "equipment" as const, id, name })),
];

const findItems = (filters: ItemFilters): ListingItem[] =>
    ALL_ITEMS.filter((item) => matchesItemFilters(item, filters)).map(({ type, id }) => ({ kind: type, id }));

type PlayerTradeRow = Awaited<ReturnType<typeof marketRepo.findPlayerTrades>>[number];

function toPlayerTrade(userId: string, { sellerId, sellerName, buyerName, resourceId, equipmentId, itemName, ...trade }: PlayerTradeRow): PlayerTrade {
    const { kind, id } = itemOf({ resourceId, equipmentId });
    const isSeller = sellerId === userId;
    return {
        ...trade,
        side: isSeller ? "sell" : "buy",
        item: { type: kind, id, name: itemName },
        otherPlayerName: isSeller ? buyerName : sellerName,
    };
}

type PlayerTradesQuery = Partial<ItemFilters> & { cursor?: string };

export async function getPlayerTrades(userId: string, { search = "", kinds = [], skills = [], cursor }: PlayerTradesQuery): Promise<PlayerTradePage> {
    const hasFilters = search !== "" || kinds.length > 0 || skills.length > 0;
    const items = hasFilters ? findItems({ search, kinds, skills }) : undefined;
    if (items?.length === 0) return { trades: [], nextCursor: null };

    const pageSize = MARKET.PLAYER_TRADES_PAGE_SIZE;
    const rows = await marketRepo.findPlayerTrades({ userId, items, cursor, limit: pageSize + 1 });
    const trades = rows.slice(0, pageSize).map((row) => toPlayerTrade(userId, row));
    const hasMore = rows.length > pageSize;

    return { trades, nextCursor: hasMore ? trades[trades.length - 1].id : null };
}
