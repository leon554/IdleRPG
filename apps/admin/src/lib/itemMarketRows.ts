import type { ItemMarketDay } from "@idlerpg/shared";
import { addMissingDays } from "./days";

export type ItemChartRow = {
    date: string;
    day: ItemMarketDay | null;
    avgUnitPrice: number | null;
    priceRange: [number, number] | null;
    itemsTraded: number;
    uniqueBuyers: number | null;
    uniqueSellers: number | null;
};

export function buildItemChartRows(days: ItemMarketDay[], rangeDays: number): ItemChartRow[] {
    return addMissingDays(days, rangeDays).map(({ date, row }) => ({
        date,
        day: row,
        avgUnitPrice: row?.avgUnitPrice ?? null,
        priceRange: row ? [row.minUnitPrice, row.maxUnitPrice] : null,
        itemsTraded: row?.itemsTraded ?? 0,
        uniqueBuyers: row?.uniqueBuyers ?? null,
        uniqueSellers: row?.uniqueSellers ?? null,
    }));
}
