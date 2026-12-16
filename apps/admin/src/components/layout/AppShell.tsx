import type { ReactNode } from "react";
import { AppHeader } from "./AppHeader";

export function AppShell({ children }: { children: ReactNode }) {
    return (
        <div className="min-h-full">
            <AppHeader />
            <main className="mx-auto max-w-7xl p-6">{children}</main>
        </div>
    );
}
