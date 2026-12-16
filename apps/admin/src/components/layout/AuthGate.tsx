import type { ReactNode } from "react";
import { useAuth } from "../../hooks/useAuth";
import { LoginPage } from "../../pages/LoginPage";
import { LoadingState } from "../ui/LoadingState";

export function AuthGate({ children }: { children: ReactNode }) {
    const { user, isRestoring } = useAuth();

    if (isRestoring) return <LoadingState />;
    if (!user) return <LoginPage />;
    return children;
}
