import type { AdminListing } from "@idlerpg/shared";
import { formatDate, formatItemName, formatNumber } from "../../lib/format";
import { Badge } from "../ui/Badge";
import { Card } from "../ui/Card";
import { DataTable } from "../ui/DataTable";
import { EmptyState } from "../ui/EmptyState";
import { numericCell, tableCell } from "../ui/classes";

const HEAD = ["Side", "Item", "Private to", "Remaining", "Unit price", "Expires"];

export function ListingsCard({ listings }: { listings: AdminListing[] }) {
    return (
        <Card title={`Active listings (${listings.length})`}>
            {listings.length === 0 ? (
                <EmptyState>No active listings.</EmptyState>
            ) : (
                <DataTable head={HEAD}>
                    {listings.map((listing) => (
                        <tr key={listing.id}>
                            <td className={tableCell}>
                                <Badge tone={listing.orderType === "sell" ? "success" : "primary"}>{listing.orderType}</Badge>
                            </td>
                            <td className={tableCell}>{formatItemName(listing.item)}</td>
                            <td className={`${tableCell} ${listing.targetUserName ? "" : "text-textMuted"}`}>{listing.targetUserName ?? "Public"}</td>
                            <td className={numericCell}>
                                {formatNumber(listing.quantity)} / {formatNumber(listing.originalQuantity)}
                            </td>
                            <td className={numericCell}>{formatNumber(listing.unitPrice)}</td>
                            <td className={`${tableCell} text-textMuted`}>{formatDate(listing.expiresAt)}</td>
                        </tr>
                    ))}
                </DataTable>
            )}
        </Card>
    );
}
