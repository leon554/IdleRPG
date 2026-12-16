import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { Role } from "@idlerpg/shared";
import { ApiError, post, request, setUnauthorizedHandler, tokenStore } from "./api";

type AdminUser = { id: string; userName: string; email: string; role: Role };

type AuthContextValue = {
    user: AdminUser | null;
    loading: boolean;
    logIn: (email: string, password: string) => Promise<void>;
    logOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

async function loadAdmin(): Promise<AdminUser> {
    const me = await request<AdminUser>("/auth/get-user");
    if (me.role !== "admin") {
        await post("/auth/logout", {}).catch(() => {});
        tokenStore.clear();
        throw new ApiError("not_found", 404);
    }
    return me;
}

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<AdminUser | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        setUnauthorizedHandler(() => setUser(null));
        return () => setUnauthorizedHandler(null);
    }, []);

    useEffect(() => {
        if (!tokenStore.get()) {
            setLoading(false);
            return;
        }
        loadAdmin()
            .then(setUser)
            .catch(() => setUser(null))
            .finally(() => setLoading(false));
    }, []);

    const logIn = useCallback(async (email: string, password: string) => {
        const { token } = await post<{ token: string }>("/auth/login", { email, password });
        tokenStore.set(token);
        setUser(await loadAdmin());
    }, []);

    const logOut = useCallback(async () => {
        await post("/auth/logout", {}).catch(() => {});
        tokenStore.clear();
        setUser(null);
    }, []);

    const value = useMemo(() => ({ user, loading, logIn, logOut }), [user, loading, logIn, logOut]);
    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
    return ctx;
}
