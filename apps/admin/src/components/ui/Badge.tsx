import type { ReactNode } from "react";

export type BadgeTone = "neutral" | "primary" | "success" | "warning" | "danger";

const TONE_CLASSES: Record<BadgeTone, string> = {
    neutral: "border-border text-textSecondary",
    primary: "border-primary/50 text-primary",
    success: "border-success/50 text-success",
    warning: "border-warning/50 text-warning",
    danger: "border-danger/50 text-danger",
};

export function Badge({ tone = "neutral", children }: { tone?: BadgeTone; children: ReactNode }) {
    return (
        <span className={`inline-flex items-center rounded border px-1.5 py-0.5 text-xs font-medium ${TONE_CLASSES[tone]}`}>
            {children}
        </span>
    );
}
