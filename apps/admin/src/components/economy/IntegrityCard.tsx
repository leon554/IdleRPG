import type { EconomySnapshot } from "@idlerpg/shared";
import { STATUS_COLORS } from "../../lib/chartTheme";
import { formatNumber } from "../../lib/format";
import { Card } from "../ui/Card";
import { DetailList } from "../ui/DetailList";
import { EmptyState } from "../ui/EmptyState";

const BALANCED_TEXT = "Gold held by players matches the ledger exactly.";
const UNBALANCED_TEXT = "Gold held by players differs from the ledger: some code path changes gold without writing a ledger entry.";

export function IntegrityCard({ snapshot }: { snapshot: EconomySnapshot | null }) {
    if (!snapshot) {
        return (
            <Card title="Integrity">
                <EmptyState>No snapshot yet.</EmptyState>
            </Card>
        );
    }

    const isBalanced = snapshot.unaccounted === 0;
    const statusColor = isBalanced ? STATUS_COLORS.good : STATUS_COLORS.critical;

    return (
        <Card title="Integrity">
            <div className="mb-3 flex items-start gap-2">
                <span aria-hidden className="mt-0.5 text-lg leading-none" style={{ color: statusColor }}>
                    {isBalanced ? "✓" : "⚠"}
                </span>
                <div>
                    <p className="font-semibold text-textPrimary">
                        {isBalanced ? "Balanced" : `${formatNumber(snapshot.unaccounted)} gold unaccounted`}
                    </p>
                    <p className="text-sm text-textMuted">{isBalanced ? BALANCED_TEXT : UNBALANCED_TEXT}</p>
                </div>
            </div>
            <DetailList
                items={[
                    { label: "Gold held", value: formatNumber(snapshot.totalGold) },
                    { label: "Ledger total", value: formatNumber(snapshot.ledgerTotal) },
                    { label: "Active today", value: formatNumber(snapshot.activePlayers) },
                    { label: "Signups today", value: formatNumber(snapshot.newSignups) },
                    { label: "Captured", value: new Date(snapshot.capturedAt).toLocaleString() },
                ]}
            />
        </Card>
    );
}
