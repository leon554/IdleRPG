import type { ReactNode } from "react";
import { Link } from "react-router";

type Variant = "primary" | "secondary";

type ButtonLinkProps = {
    to: string;
    children: ReactNode;
    variant?: Variant;
};

const variantStyles: Record<Variant, string> = {
    primary: "bg-primary text-onPrimary hover:bg-primary/80",
    secondary: "border border-border bg-surfaceRaised text-textPrimary hover:bg-border",
};

export function ButtonLink({ to, children, variant = "primary" }: ButtonLinkProps) {
    return (
        <Link
            to={to}
            className={`inline-flex items-center justify-center rounded-md px-4 py-2.5 font-mono text-sm font-bold transition-colors ${variantStyles[variant]}`}
        >
            {children}
        </Link>
    );
}
