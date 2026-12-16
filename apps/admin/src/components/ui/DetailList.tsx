import type { ReactNode } from "react";

export type DetailItem = {
    label: string;
    value: ReactNode;
};

export function DetailList({ items }: { items: DetailItem[] }) {
    return (
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-sm">
            {items.map(({ label, value }) => (
                <div key={label} className="contents">
                    <dt className="text-textMuted">{label}</dt>
                    <dd className="break-all text-textPrimary">{value}</dd>
                </div>
            ))}
        </dl>
    );
}
