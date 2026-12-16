export type LegendItem = {
    label: string;
    color: string;
    shape?: "square" | "line";
};

export function ChartLegend({ items }: { items: LegendItem[] }) {
    return (
        <ul className="mb-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-textSecondary">
            {items.map((item) => (
                <li key={item.label} className="flex items-center gap-1.5">
                    <span
                        className={item.shape === "line" ? "inline-block h-0.5 w-3" : "inline-block h-2.5 w-2.5 rounded-sm"}
                        style={{ backgroundColor: item.color }}
                    />
                    {item.label}
                </li>
            ))}
        </ul>
    );
}
