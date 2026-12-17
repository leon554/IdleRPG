import {
    GOLD_FLOW_CATEGORY, GOLD_LEDGER_TYPES, ITEM_MARKET_LIMIT,
    type EconomyDay, type EconomyOverview, type EconomyRangeDays, type EconomySnapshot, type GoldFlowTotal, type GoldLedgerType,
    type ItemMarketDetail, type ItemMarketList, type ItemMarketSort, type ItemMarketSummary, type MarketTotals,
} from "@idlerpg/shared";
import { withTransaction } from "../../db/transaction.js";
import { notFound } from "../../http/errors.js";
import { DAY_MS, ECONOMY } from "../../constants.js";
import * as economyRepo from "./economy.repository.js";

export async function aggregateEconomy(now: Date = new Date()) {
    const today = toUtcDay(now);
    const yesterday = addDays(today, -1);

    return withTransaction(async (tx) => {
        if (!(await economyRepo.tryLock(ECONOMY.AGGREGATE_LOCK_KEY, tx))) return { skipped: true as const };

        const [latestGoldFlow, latestItems, earliestLedger, earliestTrade] = await Promise.all([
            economyRepo.latestGoldFlowDay(tx),
            economyRepo.latestItemStatsDay(tx),
            economyRepo.earliestLedgerDay(tx),
            economyRepo.earliestTradeDay(tx),
        ]);

        const goldFlowsFrom = findAggregationStartDate(latestGoldFlow, earliestLedger, yesterday);
        const itemsFrom = findAggregationStartDate(latestItems, earliestTrade, yesterday);

        if (goldFlowsFrom) await economyRepo.rebuildGoldFlows(goldFlowsFrom, today, tx);
        if (itemsFrom) await economyRepo.rebuildItemMarketStats(itemsFrom, today, tx);
        await economyRepo.writeSnapshot(today, tx);

        return { skipped: false as const, flowsFrom: goldFlowsFrom, itemsFrom, today };
    }, { isolationLevel: "repeatable read" });
}

export async function getEconomyOverview(rangeDays: EconomyRangeDays): Promise<EconomyOverview> {
    const { fromDay, toDay } = rangeBounds(rangeDays);

    const [goldFlows, market, econmySnapshots, latestEcnomySnapshot] = await Promise.all([
        economyRepo.findGoldFlows(fromDay, toDay),
        economyRepo.findDailyMarketTotals(fromDay, toDay),
        economyRepo.findEconomySnapshots(fromDay, toDay),
        economyRepo.findLatestEconomySnapshot(),
    ]);

    const goldFlowsByDay = new Map<string, Partial<Record<GoldLedgerType, number>>>();
    const goldFlowTotals: Partial<Record<GoldLedgerType, GoldFlowTotal>> = {};

    for (const f of goldFlows) {
        const dayFlows = goldFlowsByDay.get(f.day) ?? {};
        dayFlows[f.type] = f.amount;
        goldFlowsByDay.set(f.day, dayFlows);

        const total = goldFlowTotals[f.type] ?? { amount: 0, entries: 0 };
        goldFlowTotals[f.type] = { amount: total.amount + f.amount, entries: total.entries + f.entries };
    }

    const marketByDay = new Map(market.map((m) => [m.day, m]));
    const economySnapshotByDay = new Map(econmySnapshots.map((s) => [s.day, s]));

    const days: EconomyDay[] = dayRange(fromDay, toDay).map((date) => {
        const dayGoldFlows = goldFlowsByDay.get(date) ?? {};
        const created = sumCategory(dayGoldFlows, "created");
        const sunk = -sumCategory(dayGoldFlows, "sunk");
        const dayMarketStats = marketByDay.get(date);
        const dayEcnomySnapshot = economySnapshotByDay.get(date);
        return {
            date,
            created,
            sunk,
            net: created - sunk,
            flows: dayGoldFlows,
            market: marketTotals(dayMarketStats?.trades ?? 0, dayMarketStats?.itemsTraded ?? 0, dayMarketStats?.goldTraded ?? 0),
            snapshot: dayEcnomySnapshot ? toEconomySnapshot(dayEcnomySnapshot) : null,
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
        totals: { created, sunk, net: created - sunk, flows: goldFlowTotals, market: marketTotals(trades, itemsTraded, goldTraded) },
        latestSnapshot: latestEcnomySnapshot ? toEconomySnapshot(latestEcnomySnapshot) : null,
        lastAggregatedAt: latestEcnomySnapshot ? latestEcnomySnapshot.capturedAt.toISOString() : null,
    };
}

export async function getItemsOverviewList(rangeDays: EconomyRangeDays, sort: ItemMarketSort, search?: string): Promise<ItemMarketList> {
    const { fromDay, toDay } = rangeBounds(rangeDays);
    const rows = await economyRepo.findItemSummaries({ fromDay, toDay, search }, sort, ITEM_MARKET_LIMIT);
    return { rangeDays, sort, items: rows.map(toItemSummary) };
}

export async function getItemDetails(rangeDays: EconomyRangeDays, item: { kind: "resource" | "equipment"; id: string; rarityId: string }): Promise<ItemMarketDetail> {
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


export const toUtcDay = (date: Date) => date.toISOString().slice(0, 10);
export const addDays = (day: string, delta: number) => toUtcDay(new Date(Date.parse(`${day}T00:00:00Z`) + delta * DAY_MS));

export function dayRange(fromDay: string, toDay: string): string[] {
    const days: string[] = [];
    for (let d = fromDay; d <= toDay; d = addDays(d, 1)) days.push(d);
    return days;
}

const findEarlierDate = (a: string, b: string) => (a < b ? a : b);
function findAggregationStartDate(latestComputedAggregation: string | null, earliestSourceData: string | null, yesterday: string): string | null {
    if (latestComputedAggregation){
        return findEarlierDate(addDays(latestComputedAggregation, -1), yesterday);
    }
    return earliestSourceData ? findEarlierDate(earliestSourceData, yesterday) : null;
}


type SnapshotRow = NonNullable<Awaited<ReturnType<typeof economyRepo.findLatestEconomySnapshot>>>;

const toEconomySnapshot = (row: SnapshotRow): EconomySnapshot => ({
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

