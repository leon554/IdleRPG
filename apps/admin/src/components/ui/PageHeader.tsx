import type { ReactNode } from "react";

type PageHeaderProps = {
    title: ReactNode;
    subtitle?: ReactNode;
    actions?: ReactNode;
};

export function PageHeader({ title, subtitle, actions }: PageHeaderProps) {
    return (
        <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
                <h1 className="text-2xl font-bold">{title}</h1>
                {subtitle && <p className="text-sm text-textMuted">{subtitle}</p>}
            </div>
            {actions}
        </div>
    );
}
