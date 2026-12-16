import type { AdminInventoryEntry } from "@idlerpg/shared";
import { formatNumber } from "../../lib/format";
import { itemKeyString } from "../../lib/itemKey";
import { Card } from "../ui/Card";
import { DataTable } from "../ui/DataTable";
import { EmptyState } from "../ui/EmptyState";
import { numericCell, tableCell } from "../ui/classes";

const HEAD = ["Item", "Type", "Rarity", "Quantity"];

export function InventoryCard({ entries }: { entries: AdminInventoryEntry[] }) {
    return (
        <Card title={`Inventory (${entries.length} stacks)`}>
            {entries.length === 0 ? (
                <EmptyState>Inventory is empty.</EmptyState>
            ) : (
                <DataTable head={HEAD}>
                    {entries.map(({ item, quantity }) => (
                        <tr key={itemKeyString(item)}>
                            <td className={tableCell}>{item.name}</td>
                            <td className={`${tableCell} text-textMuted`}>{item.kind}</td>
                            <td className={tableCell}>{item.rarityName}</td>
                            <td className={numericCell}>{formatNumber(quantity)}</td>
                        </tr>
                    ))}
                </DataTable>
            )}
        </Card>
    );
}
