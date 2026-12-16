import { useMemo } from "react";
import { Area, CartesianGrid, ComposedChart, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { CHART_COLORS } from "../../lib/chartTheme";
import { formatNumber, formatPrice } from "../../lib/format";
import type { ItemChartRow } from "../../lib/itemMarketRows";
import { ChartLegend } from "../charts/ChartLegend";
import { renderDayTooltip } from "../charts/renderDayTooltip";
import { chartMargin, dayAxisProps, gridProps, lineCursor, lineDot, valueAxisProps } from "../charts/chartAxes";
import { Card } from "../ui/Card";

const LEGEND = [
    { color: CHART_COLORS.series1, label: "Average (volume-weighted)", shape: "line" as const },
    { color: CHART_COLORS.band, label: "Min–max range" },
];

export function ItemPriceChart({ rows }: { rows: ItemChartRow[] }) {
    const dayByDate = useMemo(() => new Map(rows.map((row) => [row.date, row.day])), [rows]);

    const tooltipRows = (date: string) => {
        const day = dayByDate.get(date);
        if (!day) return null;
        return [
            { color: CHART_COLORS.series1, label: "Average", value: formatPrice(day.avgUnitPrice) },
            { label: "Lowest", value: formatNumber(day.minUnitPrice) },
            { label: "Highest", value: formatNumber(day.maxUnitPrice) },
            { label: "Trades", value: formatNumber(day.trades) },
        ];
    };

    return (
        <Card title="Unit price per day">
            <ChartLegend items={LEGEND} />
            <ResponsiveContainer width="100%" height={260}>
                <ComposedChart data={rows} margin={chartMargin}>
                    <CartesianGrid {...gridProps} />
                    <XAxis {...dayAxisProps} />
                    <YAxis {...valueAxisProps} domain={["auto", "auto"]} />
                    <Tooltip cursor={lineCursor} content={renderDayTooltip(tooltipRows)} />
                    <Area dataKey="priceRange" stroke="none" fill={CHART_COLORS.band} fillOpacity={1} isAnimationActive={false} />
                    <Line
                        dataKey="avgUnitPrice"
                        stroke={CHART_COLORS.series1}
                        strokeWidth={2}
                        dot={lineDot(CHART_COLORS.series1)}
                        isAnimationActive={false}
                    />
                </ComposedChart>
            </ResponsiveContainer>
        </Card>
    );
}
