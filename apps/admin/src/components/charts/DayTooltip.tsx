import { formatDay } from "../../lib/format";
import { ChartTooltip, type TooltipRow } from "./ChartTooltip";

type DayTooltipProps = {
    active?: boolean;
    label?: string | number;
    rowsFor: (day: string) => TooltipRow[] | null;
};

export function DayTooltip({ active, label, rowsFor }: DayTooltipProps) {
    if (!active || typeof label !== "string") return null;
    const rows = rowsFor(label);
    if (!rows) return null;
    return <ChartTooltip title={formatDay(label)} rows={rows} />;
}
