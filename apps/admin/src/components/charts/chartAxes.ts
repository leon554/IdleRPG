import { CHART_COLORS } from "../../lib/chartTheme";
import { formatCompact, formatDay } from "../../lib/format";

const baseAxis = {
    stroke: CHART_COLORS.axis,
    tick: { fill: CHART_COLORS.tick, fontSize: 11 },
    tickLine: false,
} as const;

export const dayAxisProps = {
    ...baseAxis,
    dataKey: "date",
    tickFormatter: formatDay,
    minTickGap: 24,
} as const;

export const valueAxisProps = {
    ...baseAxis,
    axisLine: false,
    width: 56,
    tickFormatter: formatCompact,
} as const;

export const gridProps = { stroke: CHART_COLORS.grid, vertical: false } as const;

export const chartMargin = { top: 8, right: 8, bottom: 0, left: 0 } as const;

export const barCursor = { fill: "rgba(255,255,255,0.04)" } as const;

export const lineCursor = { stroke: CHART_COLORS.axis } as const;

export const lineDot = (color: string) => ({ r: 4, fill: color, stroke: CHART_COLORS.surface, strokeWidth: 2 });
