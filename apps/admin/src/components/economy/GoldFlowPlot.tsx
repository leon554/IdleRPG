import { useMemo } from "react";
import { GOLD_LEDGER_LABELS, type GoldLedgerType } from "@idlerpg/shared";
import { Bar, CartesianGrid, ComposedChart, Line, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { CHART_COLORS, FLOW_COLORS } from "../../lib/chartTheme";
import { goldFlowTooltipRows, type GoldFlowRow } from "../../lib/goldFlowRows";
import { ChartLegend } from "../charts/ChartLegend";
import { renderDayTooltip } from "../charts/renderDayTooltip";
import { barCursor, chartMargin, dayAxisProps, gridProps, valueAxisProps } from "../charts/chartAxes";

type GoldFlowPlotProps = {
    rows: GoldFlowRow[];
    types: GoldLedgerType[];
};

export function GoldFlowPlot({ rows, types }: GoldFlowPlotProps) {
    const rowByDay = useMemo(() => new Map(rows.map((row) => [row.date, row])), [rows]);
    const legendItems = [
        ...types.map((type) => ({ color: FLOW_COLORS[type] ?? CHART_COLORS.series1, label: GOLD_LEDGER_LABELS[type] })),
        { color: CHART_COLORS.ink, label: "Net", shape: "line" as const },
    ];

    const tooltipRows = (day: string) => {
        const row = rowByDay.get(day);
        return row ? goldFlowTooltipRows(row, types) : null;
    };

    return (
        <>
            <ChartLegend items={legendItems} />
            <ResponsiveContainer width="100%" height={280}>
                <ComposedChart data={rows} stackOffset="sign" margin={chartMargin}>
                    <CartesianGrid {...gridProps} />
                    <XAxis {...dayAxisProps} />
                    <YAxis {...valueAxisProps} />
                    <ReferenceLine y={0} stroke={CHART_COLORS.axis} />
                    <Tooltip cursor={barCursor} content={renderDayTooltip(tooltipRows)} />
                    {types.map((type) => (
                        <Bar
                            key={type}
                            dataKey={type}
                            stackId="flow"
                            fill={FLOW_COLORS[type]}
                            stroke={CHART_COLORS.surface}
                            strokeWidth={1}
                            maxBarSize={28}
                            isAnimationActive={false}
                        />
                    ))}
                    <Line
                        dataKey="net"
                        stroke={CHART_COLORS.ink}
                        strokeWidth={2}
                        dot={false}
                        activeDot={{ r: 4, stroke: CHART_COLORS.surface, strokeWidth: 2 }}
                        isAnimationActive={false}
                    />
                </ComposedChart>
            </ResponsiveContainer>
        </>
    );
}
