import type { ButtonHTMLAttributes, ReactNode } from "react";

export function Card({ title, actions, children, className = "" }: { title?: string; actions?: ReactNode; children: ReactNode; className?: string }) {
    return (
        <section className={`rounded-md border border-border bg-surface p-4 ${className}`}>
            {(title || actions) && (
                <div className="mb-3 flex items-center justify-between gap-3">
                    {title && <h2 className="text-sm font-semibold uppercase tracking-wide text-textSecondary">{title}</h2>}
                    {actions}
                </div>
            )}
            {children}
        </section>
    );
}

type Tone = "neutral" | "primary" | "success" | "warning" | "danger";

const TONES: Record<Tone, string> = {
    neutral: "border-border text-textSecondary",
    primary: "border-primary/50 text-primary",
    success: "border-success/50 text-success",
    warning: "border-warning/50 text-warning",
    danger: "border-danger/50 text-danger",
};

export function Badge({ tone = "neutral", children }: { tone?: Tone; children: ReactNode }) {
    return <span className={`inline-flex items-center rounded border px-1.5 py-0.5 text-xs font-medium ${TONES[tone]}`}>{children}</span>;
}

type ButtonVariant = "primary" | "secondary" | "danger";

const BUTTONS: Record<ButtonVariant, string> = {
    primary: "bg-primary text-onPrimary hover:brightness-110",
    secondary: "border border-border bg-surfaceRaised text-textPrimary hover:border-borderStrong",
    danger: "bg-danger text-onPrimary hover:brightness-110",
};

export function Button({ variant = "primary", className = "", ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: ButtonVariant }) {
    return (
        <button
            className={`rounded px-3 py-1.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${BUTTONS[variant]} ${className}`}
            {...rest}
        />
    );
}

export function ErrorText({ children }: { children: ReactNode }) {
    return <p className="text-sm text-danger">{children}</p>;
}

export function Empty({ children }: { children: ReactNode }) {
    return <p className="py-4 text-center text-sm text-textMuted">{children}</p>;
}

export function Table({ head, children }: { head: string[]; children: ReactNode }) {
    return (
        <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
                <thead>
                    <tr className="border-b border-border text-xs uppercase tracking-wide text-textMuted">
                        {head.map((h) => <th key={h} className="whitespace-nowrap px-2 py-2 font-medium">{h}</th>)}
                    </tr>
                </thead>
                <tbody className="divide-y divide-border">{children}</tbody>
            </table>
        </div>
    );
}

export const cell = "whitespace-nowrap px-2 py-2";

export const inputClass = "w-full rounded border border-border bg-background px-3 py-2 text-sm text-textPrimary placeholder:text-textMuted focus:border-primary focus:outline-none";
