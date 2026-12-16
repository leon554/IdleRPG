import type { ReactNode } from "react";

type StatTileProps = {
    label: string;
    value: ReactNode;
    hint?: ReactNode;
};

export function StatTile({ label, value, hint }: StatTileProps) {
    return (
        <div className="rounded-md border border-border bg-surface p-3">
            <p className="text-xs uppercase tracking-wide text-textMuted">{label}</p>
            <p className="mt-1 text-xl font-bold text-textPrimary">{value}</p>
            {hint && <p className="mt-0.5 text-xs text-textMuted">{hint}</p>}
        </div>
    );
}
