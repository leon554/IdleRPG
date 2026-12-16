import type { ReactNode } from "react";

type CardProps = {
    title?: string;
    actions?: ReactNode;
    className?: string;
    children: ReactNode;
};

export function Card({ title, actions, className = "", children }: CardProps) {
    const hasHeader = Boolean(title || actions);

    return (
        <section className={`rounded-md border border-border bg-surface p-4 ${className}`}>
            {hasHeader && (
                <div className="mb-3 flex items-center justify-between gap-3">
                    {title && <h2 className="text-sm font-semibold uppercase tracking-wide text-textSecondary">{title}</h2>}
                    {actions}
                </div>
            )}
            {children}
        </section>
    );
}
