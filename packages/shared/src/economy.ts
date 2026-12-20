import type { AdminItemRef } from "./admin.js";

export const GOLD_LEDGER_TYPES = [
    "opening-balance",
    "quest-reward",
    "vendor-sell",
    "lottery-payout",
    "market-listing-fee",
    "inventory-upgrade",
    "lottery-ticket",
    "account-deleted",
    "market-escrow",
    "market-escrow-refund",
    "market-purchase",
    "market-sale",
    "market-swap-fee",
    "avatar-change",
] as const;

export type GoldLedgerType = (typeof GOLD_LEDGER_TYPES)[number];

export type GoldFlowCategory = "created" | "sunk" | "transfer";

export const GOLD_FLOW_CATEGORY: Record<GoldLedgerType, GoldFlowCategory> = {
    "opening-balance": "created",
    "quest-reward": "created",
    "vendor-sell": "created",
    "lottery-payout": "created",
    "market-listing-fee": "sunk",
    "inventory-upgrade": "sunk",
    "lottery-ticket": "sunk",
    "account-deleted": "sunk",
    "market-escrow": "transfer",
    "market-escrow-refund": "transfer",
    "market-purchase": "transfer",
    "market-sale": "transfer",
    "market-swap-fee": "sunk",
    "avatar-change": "sunk",
};

export const GOLD_LEDGER_LABELS: Record<GoldLedgerType, string> = {
    "opening-balance": "Opening balance",
    "quest-reward": "Quest rewards",
    "vendor-sell": "Vendor sales",
    "lottery-payout": "Lottery payouts",
    "market-listing-fee": "Listing fees",
    "inventory-upgrade": "Inventory upgrades",
    "lottery-ticket": "Lottery tickets",
    "account-deleted": "Deleted accounts",
    "market-escrow": "Market escrow",
    "market-escrow-refund": "Escrow refunds",
    "market-purchase": "Market purchases",
    "market-sale": "Market sales",
    "market-swap-fee": "Conversion fees",
    "avatar-change": "Avatar changes",
};

export const ECONOMY_RANGE_DAYS = [7, 30, 90] as const;
export type EconomyRangeDays = (typeof ECONOMY_RANGE_DAYS)[number];

export const ITEM_MARKET_SORTS = ["goldTraded", "trades", "itemsTraded"] as const;
export type ItemMarketSort = (typeof ITEM_MARKET_SORTS)[number];

export const ITEM_MARKET_LIMIT = 100;

export type GoldFlowTotal = { amount: number; entries: number };

export type MarketTotals = {
    trades: number;
    itemsTraded: number;
    goldTraded: number;
    avgUnitPrice: number | null;
};

export type EconomySnapshot = {
    totalGold: number;
    ledgerTotal: number;
    unaccounted: number;
    playersWithGold: number;
    activePlayers: number;
    newSignups: number;
    capturedAt: string;
};

export type EconomyDay = {
    date: string;
    created: number;
    sunk: number;
    net: number;
    flows: Partial<Record<GoldLedgerType, number>>;
    market: MarketTotals;
    snapshot: EconomySnapshot | null;
};

export type EconomyOverview = {
    rangeDays: EconomyRangeDays;
    days: EconomyDay[];
    totals: {
        created: number;
        sunk: number;
        net: number;
        flows: Partial<Record<GoldLedgerType, GoldFlowTotal>>;
        market: MarketTotals;
    };
    latestSnapshot: EconomySnapshot | null;
    lastAggregatedAt: string | null;
};

export type ItemMarketSummary = {
    item: AdminItemRef;
    trades: number;
    itemsTraded: number;
    goldTraded: number;
    avgUnitPrice: number;
    minUnitPrice: number;
    maxUnitPrice: number;
    avgDailyBuyers: number;
    avgDailySellers: number;
    activeDays: number;
};

export type ItemMarketList = {
    rangeDays: EconomyRangeDays;
    sort: ItemMarketSort;
    items: ItemMarketSummary[];
};

export type ItemMarketDay = {
    date: string;
    trades: number;
    itemsTraded: number;
    goldTraded: number;
    avgUnitPrice: number;
    minUnitPrice: number;
    maxUnitPrice: number;
    uniqueBuyers: number;
    uniqueSellers: number;
};

export type ItemMarketDetail = {
    rangeDays: EconomyRangeDays;
    item: AdminItemRef;
    summary: ItemMarketSummary | null;
    days: ItemMarketDay[];
};
