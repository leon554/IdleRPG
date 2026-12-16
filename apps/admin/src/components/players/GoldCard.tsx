import { formatNumber } from "../../lib/format";
import { Card } from "../ui/Card";

export function GoldCard({ gold, maxSpace }: { gold: number | null; maxSpace: number | null }) {
    return (
        <Card title="Gold">
            <p className="text-3xl font-bold text-warning">{gold === null ? "—" : formatNumber(gold)}</p>
            <p className="mt-1 text-sm text-textMuted">
                Inventory space: {maxSpace === null ? "no inventory" : formatNumber(maxSpace)}
            </p>
        </Card>
    );
}
