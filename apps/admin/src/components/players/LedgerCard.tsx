import { GOLD_LEDGER_LABELS, type AdminLedgerEntry } from "@idlerpg/shared";
import { formatDate, formatNumber, formatSigned } from "../../lib/format";
import { Card } from "../ui/Card";
import { DataTable } from "../ui/DataTable";
import { EmptyState } from "../ui/EmptyState";
import { numericCell, tableCell } from "../ui/classes";

const HEAD = ["Time", "Type", "Amount", "Balance after", "Reference"];

export function LedgerCard({ entries }: { entries: AdminLedgerEntry[] }) {
    return (
        <Card title={`Gold ledger (last ${entries.length})`}>
            {entries.length === 0 ? (
                <EmptyState>No ledger entries.</EmptyState>
            ) : (
                <DataTable head={HEAD}>
                    {entries.map((entry) => (
                        <tr key={entry.id}>
                            <td className={`${tableCell} text-textMuted`}>{formatDate(entry.createdAt)}</td>
                            <td className={tableCell}>{GOLD_LEDGER_LABELS[entry.type]}</td>
                            <td className={`${numericCell} ${entry.amount > 0 ? "text-success" : "text-danger"}`}>
                                {formatSigned(entry.amount)}
                            </td>
                            <td className={numericCell}>{formatNumber(entry.balanceAfter)}</td>
                            <td className={`${tableCell} font-mono text-xs text-textMuted`}>{entry.refId ?? "—"}</td>
                        </tr>
                    ))}
                </DataTable>
            )}
        </Card>
    );
}
