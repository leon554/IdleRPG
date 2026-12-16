import { GOLD_FLOW_CATEGORY, GOLD_LEDGER_LABELS, GOLD_LEDGER_TYPES, type EconomyDay, type GoldLedgerType } from "@idlerpg/shared";
import { FLOW_COLORS } from "./chartTheme";
import { formatNumber } from "./format";

export type GoldFlowRow = {
    date: string;
    net: number;
} & Partial<Record<GoldLedgerType, number>>;

const NON_TRANSFER_TYPES = GOLD_LEDGER_TYPES.filter((type) => GOLD_FLOW_CATEGORY[type] !== "transfer");

const openingBalance = (day: EconomyDay) => day.flows["opening-balance"] ?? 0;

export const totalOpeningBalance = (days: EconomyDay[]) => days.reduce((sum, day) => sum + openingBalance(day), 0);

export function visibleFlowTypes(days: EconomyDay[], includeOpening: boolean): GoldLedgerType[] {
    return NON_TRANSFER_TYPES.filter(
        (type) => (includeOpening || type !== "opening-balance") && days.some((day) => (day.flows[type] ?? 0) !== 0),
    );
}

export function buildGoldFlowRows(days: EconomyDay[], types: GoldLedgerType[], includeOpening: boolean): GoldFlowRow[] {
    return days.map((day) => {
        const row: GoldFlowRow = { date: day.date, net: includeOpening ? day.net : day.net - openingBalance(day) };
        for (const type of types) row[type] = day.flows[type] ?? 0;
        return row;
    });
}

export function goldFlowTooltipRows(row: GoldFlowRow, types: GoldLedgerType[]) {
    const flowRows = types
        .filter((type) => (row[type] ?? 0) !== 0)
        .map((type) => ({ color: FLOW_COLORS[type], label: GOLD_LEDGER_LABELS[type], value: formatNumber(row[type] ?? 0) }));
    return [...flowRows, { label: "Net", value: formatNumber(row.net) }];
}
