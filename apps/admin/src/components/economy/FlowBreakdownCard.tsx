import {
    GOLD_FLOW_CATEGORY,
    GOLD_LEDGER_LABELS,
    GOLD_LEDGER_TYPES,
    type EconomyOverview,
    type GoldFlowCategory,
} from "@idlerpg/shared";
import { formatNumber } from "../../lib/format";
import { Badge, type BadgeTone } from "../ui/Badge";
import { Card } from "../ui/Card";
import { DataTable } from "../ui/DataTable";
import { EmptyState } from "../ui/EmptyState";
import { numericCell, tableCell } from "../ui/classes";

const HEAD = ["Source", "Category", "Gold", "Entries"];

const TRANSFER_NOTE = "Transfers move gold between players and are excluded from created, sunk and net.";

const CATEGORY_TONES: Record<GoldFlowCategory, BadgeTone> = {
    created: "success",
    sunk: "danger",
    transfer: "neutral",
};

export function FlowBreakdownCard({ flows }: { flows: EconomyOverview["totals"]["flows"] }) {
    const rows = GOLD_LEDGER_TYPES.flatMap((type) => {
        const total = flows[type];
        return total ? [{ type, category: GOLD_FLOW_CATEGORY[type], ...total }] : [];
    });

    return (
        <Card title="Breakdown by source">
            {rows.length === 0 ? (
                <EmptyState>No ledger activity in this range.</EmptyState>
            ) : (
                <DataTable head={HEAD}>
                    {rows.map((row) => (
                        <tr key={row.type}>
                            <td className={tableCell}>{GOLD_LEDGER_LABELS[row.type]}</td>
                            <td className={tableCell}>
                                <Badge tone={CATEGORY_TONES[row.category]}>{row.category}</Badge>
                            </td>
                            <td className={numericCell}>{formatNumber(row.amount)}</td>
                            <td className={numericCell}>{formatNumber(row.entries)}</td>
                        </tr>
                    ))}
                </DataTable>
            )}
            <p className="mt-2 text-xs text-textMuted">{TRANSFER_NOTE}</p>
        </Card>
    );
}
