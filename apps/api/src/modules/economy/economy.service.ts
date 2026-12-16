import {
    GOLD_FLOW_CATEGORY, GOLD_LEDGER_TYPES, ITEM_MARKET_LIMIT,
    type EconomyDay, type EconomyOverview, type EconomyRangeDays, type EconomySnapshot, type GoldFlowTotal, type GoldLedgerType,
    type ItemMarketDetail, type ItemMarketList, type ItemMarketSort, type ItemMarketSummary, type MarketTotals,
} from "@idlerpg/shared";
import { db } from "../../db/index.js";
import { notFound } from "../../http/errors.js";
import { DAY_MS, ECONOMY } from "../../constants.js";
import * as economyRepo from "./economy.repository.js";

export const toUtcDay = (date: Date) => date.toISOString().slice(0, 10);

export const addDays = (day: string, delta: number) => toUtcDay(new Date(Date.parse(`${day}T00:00:00Z`) + delta * DAY_MS));

export function dayRange(fromDay: string, toDay: string): string[] {
    const days: string[] = [];
    for (let d = fromDay; d <= toDay; d = addDays(d, 1)) days.push(d);
    return days;
}

const earlier = (a: string, b: string) => (a < b ? a : b);

function rebuildStart(latest: string | null, earliest: string | null, yesterday: string): string | null {
    if (latest) return earlier(addDays(latest, -1), yesterday);
    return earliest ? earlier(earliest, yesterday) : null;
}

export async function aggregateEconomy(now: Date = new Date()) {
    const today = toUtcDay(now);
    const yesterday = addDays(today, -1);

    return db.transaction(async (tx) => {
        if (!(await economyRepo.tryLock(ECONOMY.AGGREGATE_LOCK_KEY, tx))) return { skipped: true as const };

        const [latestFlow, latestItems, earliestLedger, earliestTrade] = await Promise.all([
            economyRepo.latestFlowDay(tx),
            economyRepo.latestItemStatsDay(tx),
            economyRepo.earliestLedgerDay(tx),
            economyRepo.earliestTradeDay(tx),
        ]);

        const flowsFrom = rebuildStart(latestFlow, earliestLedger, yesterday);
        const itemsFrom = rebuildStart(latestItems, earliestTrade, yesterday);

        if (flowsFrom) await economyRepo.rebuildGoldFlows(flowsFrom, today, tx);
        if (itemsFrom) await economyRepo.rebuildItemMarketStats(itemsFrom, today, tx);
        await economyRepo.writeSnapshot(today, tx);

        return { skipped: false as const, flowsFrom, itemsFrom, today };
    }, { isolationLevel: "repeatable read" });
}

type SnapshotRow = NonNullable<Awaited<ReturnType<typeof economyRepo.findLatestSnapshot>>>;

const toSnapshot = (row: SnapshotRow): EconomySnapshot => ({
    totalGold: row.totalGold,
    ledgerTotal: row.ledgerTotal,
    unaccounted: row.totalGold - row.ledgerTotal,
    playersWithGold: row.playersWithGold,
    activePlayers: row.activePlayers,
    newSignups: row.newSignups,
    capturedAt: row.capturedAt.toISOString(),
});

const marketTotals = (trades: number, itemsTraded: number, goldTraded: number): MarketTotals => ({
    trades,
    itemsTraded,
    goldTraded,
    avgUnitPrice: itemsTraded > 0 ? goldTraded / itemsTraded : null,
});

const rangeBounds = (rangeDays: EconomyRangeDays, now: Date = new Date()) => {
    const toDay = toUtcDay(now);
    return { fromDay: addDays(toDay, -(rangeDays - 1)), toDay };
};

const sumCategory = (flows: Partial<Record<GoldLedgerType, number>>, category: "created" | "sunk") =>
    GOLD_LEDGER_TYPES.filter((t) => GOLD_FLOW_CATEGORY[t] === category).reduce((sum, t) => sum + (flows[t] ?? 0), 0);

export async function getOverview(rangeDays: EconomyRangeDays): Promise<EconomyOverview> {
    const { fromDay, toDay } = rangeBounds(rangeDays);
    const [flows, market, snapshots, latest] = await Promise.all([
        economyRepo.findFlows(fromDay, toDay),
        economyRepo.findDailyMarketTotals(fromDay, toDay),
        economyRepo.findSnapshots(fromDay, toDay),
        economyRepo.findLatestSnapshot(),
    ]);

    const flowsByDay = new Map<string, Partial<Record<GoldLedgerType, number>>>();
    const flowTotals: Partial<Record<GoldLedgerType, GoldFlowTotal>> = {};
    for (const f of flows) {
        const dayFlows = flowsByDay.get(f.day) ?? {};
        dayFlows[f.type] = f.amount;
        flowsByDay.set(f.day, dayFlows);
        const total = flowTotals[f.type] ?? { amount: 0, entries: 0 };
        flowTotals[f.type] = { amount: total.amount + f.amount, entries: total.entries + f.entries };
    }
    const marketByDay = new Map(market.map((m) => [m.day, m]));
    const snapshotByDay = new Map(snapshots.map((s) => [s.day, s]));

    const days: EconomyDay[] = dayRange(fromDay, toDay).map((date) => {
        const dayFlows = flowsByDay.get(date) ?? {};
        const created = sumCategory(dayFlows, "created");
        const sunk = -sumCategory(dayFlows, "sunk");
        const m = marketByDay.get(date);
        const snap = snapshotByDay.get(date);
        return {
            date,
            created,
            sunk,
            net: created - sunk,
            flows: dayFlows,
            market: marketTotals(m?.trades ?? 0, m?.itemsTraded ?? 0, m?.goldTraded ?? 0),
            snapshot: snap ? toSnapshot(snap) : null,
        };
    });

    const created = days.reduce((s, d) => s + d.created, 0);
    const sunk = days.reduce((s, d) => s + d.sunk, 0);
    const trades = days.reduce((s, d) => s + d.market.trades, 0);
    const itemsTraded = days.reduce((s, d) => s + d.market.itemsTraded, 0);
    const goldTraded = days.reduce((s, d) => s + d.market.goldTraded, 0);

    return {
        rangeDays,
        days,
        totals: { created, sunk, net: created - sunk, flows: flowTotals, market: marketTotals(trades, itemsTraded, goldTraded) },
        latestSnapshot: latest ? toSnapshot(latest) : null,
        lastAggregatedAt: latest ? latest.capturedAt.toISOString() : null,
    };
}

type SummaryRow = NonNullable<Awaited<ReturnType<typeof economyRepo.findItemSummary>>>;

const toItemSummary = (row: SummaryRow): ItemMarketSummary => ({
    item: { kind: row.itemKind, id: row.itemId, name: row.itemName ?? row.itemId, rarityId: row.rarityId, rarityName: row.rarityName },
    trades: row.trades,
    itemsTraded: row.itemsTraded,
    goldTraded: row.goldTraded,
    avgUnitPrice: row.goldTraded / row.itemsTraded,
    minUnitPrice: row.minUnitPrice,
    maxUnitPrice: row.maxUnitPrice,
    avgDailyBuyers: row.avgDailyBuyers,
    avgDailySellers: row.avgDailySellers,
    activeDays: row.activeDays,
});

export async function getItemList(rangeDays: EconomyRangeDays, sort: ItemMarketSort, search?: string): Promise<ItemMarketList> {
    const { fromDay, toDay } = rangeBounds(rangeDays);
    const rows = await economyRepo.findItemSummaries({ fromDay, toDay, search }, sort, ITEM_MARKET_LIMIT);
    return { rangeDays, sort, items: rows.map(toItemSummary) };
}

export async function getItemDetail(rangeDays: EconomyRangeDays, item: { kind: "resource" | "equipment"; id: string; rarityId: string }): Promise<ItemMarketDetail> {
    const names = await economyRepo.findItemNames(item);
    if (!names) throw notFound("item_not_found");

    const { fromDay, toDay } = rangeBounds(rangeDays);
    const [summary, days] = await Promise.all([
        economyRepo.findItemSummary({ fromDay, toDay, item }),
        economyRepo.findItemDays(item, fromDay, toDay),
    ]);

    return {
        rangeDays,
        item: { kind: item.kind, id: item.id, name: names.itemName, rarityId: item.rarityId, rarityName: names.rarityName },
        summary: summary ? toItemSummary(summary) : null,
        days: days.map((d) => ({
            date: d.day,
            trades: d.trades,
            itemsTraded: d.itemsTraded,
            goldTraded: d.goldTraded,
            avgUnitPrice: d.goldTraded / d.itemsTraded,
            minUnitPrice: d.minUnitPrice,
            maxUnitPrice: d.maxUnitPrice,
            uniqueBuyers: d.uniqueBuyers,
            uniqueSellers: d.uniqueSellers,
        })),
    };
}
