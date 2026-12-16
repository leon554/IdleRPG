export type TooltipRow = {
    label: string;
    value: string;
    color?: string;
};

export function ChartTooltip({ title, rows }: { title: string; rows: TooltipRow[] }) {
    return (
        <div className="min-w-48 rounded border border-border bg-surfaceRaised px-3 py-2 text-xs shadow-lg">
            <p className="mb-1 font-semibold text-textPrimary">{title}</p>
            <ul className="flex flex-col gap-0.5">
                {rows.map((row) => (
                    <li key={row.label} className="flex items-center justify-between gap-4">
                        <span className="flex items-center gap-1.5 text-textSecondary">
                            {row.color && <span className="inline-block h-2 w-2 rounded-sm" style={{ backgroundColor: row.color }} />}
                            {row.label}
                        </span>
                        <span className="tabular-nums text-textPrimary">{row.value}</span>
                    </li>
                ))}
            </ul>
        </div>
    );
}
