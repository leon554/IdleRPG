import type { AdminTrade } from "@idlerpg/shared";
import { formatDate, formatItemName, formatNumber } from "../../lib/format";
import { Badge } from "../ui/Badge";
import { Card } from "../ui/Card";
import { DataTable } from "../ui/DataTable";
import { EmptyState } from "../ui/EmptyState";
import { numericCell, tableCell } from "../ui/classes";

const HEAD = ["Time", "Side", "Item", "Qty", "Unit price", "With"];

export function TradesCard({ trades }: { trades: AdminTrade[] }) {
    return (
        <Card title={`Recent trades (${trades.length})`}>
            {trades.length === 0 ? (
                <EmptyState>No trades.</EmptyState>
            ) : (
                <DataTable head={HEAD}>
                    {trades.map((trade) => (
                        <tr key={trade.id}>
                            <td className={`${tableCell} text-textMuted`}>{formatDate(trade.tradedAt)}</td>
                            <td className={tableCell}>
                                <span className="inline-flex gap-1">
                                    <Badge tone={trade.side === "seller" ? "success" : "primary"}>
                                        {trade.side === "seller" ? "sold" : "bought"}
                                    </Badge>
                                    {trade.wasPrivate && <Badge>private</Badge>}
                                </span>
                            </td>
                            <td className={tableCell}>{formatItemName(trade.item)}</td>
                            <td className={numericCell}>{formatNumber(trade.quantity)}</td>
                            <td className={numericCell}>{formatNumber(trade.unitPrice)}</td>
                            <td className={`${tableCell} text-textSecondary`}>{trade.counterpartyName ?? "Deleted player"}</td>
                        </tr>
                    ))}
                </DataTable>
            )}
        </Card>
    );
}
