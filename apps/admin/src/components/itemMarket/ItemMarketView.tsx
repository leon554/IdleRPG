import { useMemo } from "react";
import type { ItemMarketDetail } from "@idlerpg/shared";
import { buildItemChartRows } from "../../lib/itemMarketRows";
import { DailyBarChart } from "../charts/DailyBarChart";
import { Card } from "../ui/Card";
import { EmptyState } from "../ui/EmptyState";
import { ItemDailyTable } from "./ItemDailyTable";
import { ItemPriceChart } from "./ItemPriceChart";
import { ItemStatTiles } from "./ItemStatTiles";
import { ItemTradersChart } from "./ItemTradersChart";

export function ItemMarketView({ detail }: { detail: ItemMarketDetail }) {
    const rows = useMemo(() => buildItemChartRows(detail.days, detail.rangeDays), [detail.days, detail.rangeDays]);
    const volume = useMemo(() => rows.map((row) => ({ date: row.date, value: row.itemsTraded })), [rows]);

    if (!detail.summary) {
        return (
            <Card>
                <EmptyState>No trades for this item in the last {detail.rangeDays} days.</EmptyState>
            </Card>
        );
    }

    return (
        <>
            <ItemStatTiles summary={detail.summary} />
            <ItemPriceChart rows={rows} />
            <div className="grid gap-4 lg:grid-cols-2">
                <DailyBarChart title="Items traded per day" valueLabel="Items traded" data={volume} emptyText="No trades." />
                <ItemTradersChart rows={rows} />
            </div>
            <ItemDailyTable days={detail.days} />
        </>
    );
}
