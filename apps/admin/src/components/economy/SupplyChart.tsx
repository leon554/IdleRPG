import { useMemo } from "react";
import type { EconomyDay } from "@idlerpg/shared";
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { CHART_COLORS } from "../../lib/chartTheme";
import { formatNumber } from "../../lib/format";
import { renderDayTooltip } from "../charts/renderDayTooltip";
import { chartMargin, dayAxisProps, gridProps, lineCursor, lineDot, valueAxisProps } from "../charts/chartAxes";
import { Card } from "../ui/Card";
import { EmptyState } from "../ui/EmptyState";

const FILLING_IN_TEXT = "Supply snapshots started recently; the line fills in as days pass.";

export function SupplyChart({ days }: { days: EconomyDay[] }) {
    const rows = useMemo(() => days.map((day) => ({ date: day.date, supply: day.snapshot?.totalGold ?? null })), [days]);
    const supplyByDay = useMemo(() => new Map(rows.map((row) => [row.date, row.supply])), [rows]);
    const capturedDays = rows.filter((row) => row.supply !== null).length;

    const tooltipRows = (day: string) => {
        const supply = supplyByDay.get(day);
        return supply == null ? null : [{ color: CHART_COLORS.series1, label: "Gold held", value: formatNumber(supply) }];
    };

    if (capturedDays === 0) {
        return (
            <Card title="Gold supply (end of day)">
                <EmptyState>No snapshots in this range yet.</EmptyState>
            </Card>
        );
    }

    return (
        <Card title="Gold supply (end of day)">
            <ResponsiveContainer width="100%" height={200}>
                <LineChart data={rows} margin={chartMargin}>
                    <CartesianGrid {...gridProps} />
                    <XAxis {...dayAxisProps} />
                    <YAxis {...valueAxisProps} domain={[0, "auto"]} />
                    <Tooltip cursor={lineCursor} content={renderDayTooltip(tooltipRows)} />
                    <Line
                        dataKey="supply"
                        stroke={CHART_COLORS.series1}
                        strokeWidth={2}
                        dot={lineDot(CHART_COLORS.series1)}
                        isAnimationActive={false}
                    />
                </LineChart>
            </ResponsiveContainer>
            {capturedDays < 2 && <p className="mt-2 text-xs text-textMuted">{FILLING_IN_TEXT}</p>}
        </Card>
    );
}
