import type { ReactNode } from "react";

export function ErrorText({ children }: { children: ReactNode }) {
    return (
        <p role="alert" className="text-sm text-danger">
            {children}
        </p>
    );
}
