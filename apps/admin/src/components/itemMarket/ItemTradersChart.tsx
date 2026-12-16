import { useMemo } from "react";
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { CHART_COLORS } from "../../lib/chartTheme";
import { formatNumber } from "../../lib/format";
import type { ItemChartRow } from "../../lib/itemMarketRows";
import { ChartLegend } from "../charts/ChartLegend";
import { renderDayTooltip } from "../charts/renderDayTooltip";
import { chartMargin, dayAxisProps, gridProps, lineCursor, lineDot, valueAxisProps } from "../charts/chartAxes";
import { Card } from "../ui/Card";

const LEGEND = [
    { color: CHART_COLORS.series1, label: "Buyers", shape: "line" as const },
    { color: CHART_COLORS.series2, label: "Sellers", shape: "line" as const },
];

export function ItemTradersChart({ rows }: { rows: ItemChartRow[] }) {
    const dayByDate = useMemo(() => new Map(rows.map((row) => [row.date, row.day])), [rows]);

    const tooltipRows = (date: string) => {
        const day = dayByDate.get(date);
        if (!day) return null;
        return [
            { color: CHART_COLORS.series1, label: "Buyers", value: formatNumber(day.uniqueBuyers) },
            { color: CHART_COLORS.series2, label: "Sellers", value: formatNumber(day.uniqueSellers) },
        ];
    };

    return (
        <Card title="Unique traders per day">
            <ChartLegend items={LEGEND} />
            <ResponsiveContainer width="100%" height={176}>
                <LineChart data={rows} margin={chartMargin}>
                    <CartesianGrid {...gridProps} />
                    <XAxis {...dayAxisProps} />
                    <YAxis {...valueAxisProps} allowDecimals={false} />
                    <Tooltip cursor={lineCursor} content={renderDayTooltip(tooltipRows)} />
                    <Line
                        dataKey="uniqueBuyers"
                        stroke={CHART_COLORS.series1}
                        strokeWidth={2}
                        dot={lineDot(CHART_COLORS.series1)}
                        isAnimationActive={false}
                    />
                    <Line
                        dataKey="uniqueSellers"
                        stroke={CHART_COLORS.series2}
                        strokeWidth={2}
                        dot={lineDot(CHART_COLORS.series2)}
                        isAnimationActive={false}
                    />
                </LineChart>
            </ResponsiveContainer>
        </Card>
    );
}
