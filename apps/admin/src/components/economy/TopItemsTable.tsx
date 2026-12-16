import { useNavigate } from "react-router";
import type { EconomyRangeDays, ItemMarketSort, ItemMarketSummary } from "@idlerpg/shared";
import { formatItemName, formatNumber, formatPrice } from "../../lib/format";
import { itemKeyString, itemMarketHref } from "../../lib/itemKey";
import { ITEM_MARKET_SORT_LABELS } from "../../lib/itemMarketSorts";
import { DataTable } from "../ui/DataTable";
import { numericCell, tableCell } from "../ui/classes";
import { SortableHeader } from "./SortableHeader";

type TopItemsTableProps = {
    items: ItemMarketSummary[];
    days: EconomyRangeDays;
    sort: ItemMarketSort;
    onSort: (sort: ItemMarketSort) => void;
};

export function TopItemsTable({ items, days, sort, onSort }: TopItemsTableProps) {
    const navigate = useNavigate();
    const sortable = (column: ItemMarketSort) => (
        <SortableHeader column={column} label={ITEM_MARKET_SORT_LABELS[column]} activeColumn={sort} onSort={onSort} />
    );
    const head = [
        "Item",
        sortable("trades"),
        sortable("itemsTraded"),
        sortable("goldTraded"),
        "Avg price",
        "Range",
        "Buyers / sellers per day",
        "Days",
    ];

    return (
        <DataTable head={head}>
            {items.map((summary) => (
                <tr
                    key={itemKeyString(summary.item)}
                    className="cursor-pointer hover:bg-surfaceRaised"
                    onClick={() => navigate(itemMarketHref(summary.item, days))}
                >
                    <td className={`${tableCell} font-medium`}>{formatItemName(summary.item)}</td>
                    <td className={numericCell}>{formatNumber(summary.trades)}</td>
                    <td className={numericCell}>{formatNumber(summary.itemsTraded)}</td>
                    <td className={numericCell}>{formatNumber(summary.goldTraded)}</td>
                    <td className={numericCell}>{formatPrice(summary.avgUnitPrice)}</td>
                    <td className={`${numericCell} text-textMuted`}>
                        {formatNumber(summary.minUnitPrice)}–{formatNumber(summary.maxUnitPrice)}
                    </td>
                    <td className={`${numericCell} text-textMuted`}>
                        {summary.avgDailyBuyers.toFixed(1)} / {summary.avgDailySellers.toFixed(1)}
                    </td>
                    <td className={`${numericCell} text-textMuted`}>{summary.activeDays}</td>
                </tr>
            ))}
        </DataTable>
    );
}
