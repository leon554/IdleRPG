import type { ButtonHTMLAttributes } from "react";

type ButtonVariant = "primary" | "secondary" | "danger";

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
    primary: "bg-primary text-onPrimary hover:brightness-110",
    secondary: "border border-border bg-surfaceRaised text-textPrimary hover:border-borderStrong",
    danger: "bg-danger text-onPrimary hover:brightness-110",
};

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: ButtonVariant };

export function Button({ variant = "primary", className = "", type = "button", ...rest }: ButtonProps) {
    return (
        <button
            type={type}
            className={
                "rounded px-3 py-1.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 " +
                `${VARIANT_CLASSES[variant]} ${className}`
            }
            {...rest}
        />
    );
}
