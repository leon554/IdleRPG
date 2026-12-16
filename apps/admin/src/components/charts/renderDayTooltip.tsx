import type { TooltipRow } from "./ChartTooltip";
import { DayTooltip } from "./DayTooltip";

type TooltipRenderProps = {
    active?: boolean;
    label?: string | number;
};

export const renderDayTooltip =
    (rowsFor: (day: string) => TooltipRow[] | null) =>
    ({ active, label }: TooltipRenderProps) => <DayTooltip active={active} label={label} rowsFor={rowsFor} />;
