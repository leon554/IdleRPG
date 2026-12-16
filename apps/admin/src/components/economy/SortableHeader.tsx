type SortableHeaderProps<T extends string> = {
    column: T;
    label: string;
    activeColumn: T;
    onSort: (column: T) => void;
};

export function SortableHeader<T extends string>({ column, label, activeColumn, onSort }: SortableHeaderProps<T>) {
    const isActive = column === activeColumn;

    return (
        <button
            type="button"
            onClick={() => onSort(column)}
            aria-sort={isActive ? "descending" : undefined}
            className={`uppercase tracking-wide ${isActive ? "text-textPrimary" : "hover:text-textSecondary"}`}
        >
            {label}
            {isActive && " ↓"}
        </button>
    );
}
