import type { ItemMarketDay } from "@idlerpg/shared";
import { formatDay, formatNumber, formatPrice } from "../../lib/format";
import { Card } from "../ui/Card";
import { DataTable } from "../ui/DataTable";
import { numericCell, tableCell } from "../ui/classes";

const HEAD = ["Day", "Trades", "Items", "Gold", "Avg price", "Low", "High", "Buyers", "Sellers"];

export function ItemDailyTable({ days }: { days: ItemMarketDay[] }) {
    const newestFirst = [...days].reverse();

    return (
        <Card title="Daily table">
            <DataTable head={HEAD}>
                {newestFirst.map((day) => (
                    <tr key={day.date}>
                        <td className={tableCell}>{formatDay(day.date)}</td>
                        <td className={numericCell}>{formatNumber(day.trades)}</td>
                        <td className={numericCell}>{formatNumber(day.itemsTraded)}</td>
                        <td className={numericCell}>{formatNumber(day.goldTraded)}</td>
                        <td className={numericCell}>{formatPrice(day.avgUnitPrice)}</td>
                        <td className={numericCell}>{formatNumber(day.minUnitPrice)}</td>
                        <td className={numericCell}>{formatNumber(day.maxUnitPrice)}</td>
                        <td className={numericCell}>{formatNumber(day.uniqueBuyers)}</td>
                        <td className={numericCell}>{formatNumber(day.uniqueSellers)}</td>
                    </tr>
                ))}
            </DataTable>
        </Card>
    );
}
