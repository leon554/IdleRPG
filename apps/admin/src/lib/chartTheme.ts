import type { GoldLedgerType } from "@idlerpg/shared";

export const CHART_COLORS = {
    surface: "#1B1D20",
    grid: "#2C2F34",
    axis: "#474A50",
    tick: "#93979D",
    ink: "#E9EBED",
    series1: "#338ced",
    series2: "#e76624",
    band: "rgba(51,140,237,0.25)",
};

export const FLOW_COLORS: Partial<Record<GoldLedgerType, string>> = {
    "opening-balance": "#338ced",
    "quest-reward": "#e76624",
    "vendor-sell": "#00a888",
    "lottery-payout": "#d28e05",
    "market-listing-fee": "#e24d8b",
    "inventory-upgrade": "#0aac23",
    "lottery-ticket": "#9887ef",
    "account-deleted": "#eb6263",
    "avatar-change": "#c2a1f5",
};

export const STATUS_COLORS = {
    good: "#0aac23",
    critical: "#dc3c3d",
};
