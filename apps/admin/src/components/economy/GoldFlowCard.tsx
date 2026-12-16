import { useMemo, useState } from "react";
import type { EconomyDay } from "@idlerpg/shared";
import { formatNumber } from "../../lib/format";
import { buildGoldFlowRows, totalOpeningBalance, visibleFlowTypes } from "../../lib/goldFlowRows";
import { Card } from "../ui/Card";
import { EmptyState } from "../ui/EmptyState";
import { GoldFlowPlot } from "./GoldFlowPlot";

export function GoldFlowCard({ days }: { days: EconomyDay[] }) {
    const [includeOpening, setIncludeOpening] = useState(false);
    const types = useMemo(() => visibleFlowTypes(days, includeOpening), [days, includeOpening]);
    const rows = useMemo(() => buildGoldFlowRows(days, types, includeOpening), [days, types, includeOpening]);
    const hiddenOpening = includeOpening ? 0 : totalOpeningBalance(days);

    const toggle = (
        <label className="flex items-center gap-2 text-xs text-textSecondary">
            <input type="checkbox" checked={includeOpening} onChange={(event) => setIncludeOpening(event.target.checked)} />
            Include opening balance
        </label>
    );

    return (
        <Card title="Gold created vs sunk" actions={toggle}>
            {types.length === 0 ? (
                <EmptyState>No gold created or sunk in this range.</EmptyState>
            ) : (
                <GoldFlowPlot rows={rows} types={types} />
            )}
            {hiddenOpening !== 0 && (
                <p className="mt-2 text-xs text-textMuted">
                    Opening balance hidden from the chart: {formatNumber(hiddenOpening)} gold in this range
                    (still counted in the totals).
                </p>
            )}
        </Card>
    );
}
