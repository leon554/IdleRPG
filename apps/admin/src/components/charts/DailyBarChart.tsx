import { useMemo } from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { CHART_COLORS } from "../../lib/chartTheme";
import { formatNumber } from "../../lib/format";
import { Card } from "../ui/Card";
import { EmptyState } from "../ui/EmptyState";
import { barCursor, chartMargin, dayAxisProps, gridProps, valueAxisProps } from "./chartAxes";
import { renderDayTooltip } from "./renderDayTooltip";

export type DailyValue = {
    date: string;
    value: number;
};

type DailyBarChartProps = {
    title: string;
    valueLabel: string;
    data: DailyValue[];
    emptyText: string;
};

export function DailyBarChart({ title, valueLabel, data, emptyText }: DailyBarChartProps) {
    const valueByDay = useMemo(() => new Map(data.map((point) => [point.date, point.value])), [data]);
    const isEmpty = data.every((point) => point.value === 0);

    const tooltipRows = (day: string) => {
        const value = valueByDay.get(day);
        return value === undefined ? null : [{ color: CHART_COLORS.series1, label: valueLabel, value: formatNumber(value) }];
    };

    return (
        <Card title={title}>
            {isEmpty ? (
                <EmptyState>{emptyText}</EmptyState>
            ) : (
                <ResponsiveContainer width="100%" height={200}>
                    <BarChart data={data} margin={chartMargin}>
                        <CartesianGrid {...gridProps} />
                        <XAxis {...dayAxisProps} />
                        <YAxis {...valueAxisProps} allowDecimals={false} />
                        <Tooltip cursor={barCursor} content={renderDayTooltip(tooltipRows)} />
                        <Bar
                            dataKey="value"
                            fill={CHART_COLORS.series1}
                            radius={[4, 4, 0, 0]}
                            maxBarSize={28}
                            isAnimationActive={false}
                        />
                    </BarChart>
                </ResponsiveContainer>
            )}
        </Card>
    );
}
