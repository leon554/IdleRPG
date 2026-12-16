import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import * as authApi from "../api/auth";
import { setUnauthorizedHandler, tokenStore } from "../api/client";
import { AuthContext } from "./authContext";

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<authApi.AdminUser | null>(null);
    const [isRestoring, setIsRestoring] = useState(() => tokenStore.get() !== null);

    useEffect(() => {
        setUnauthorizedHandler(() => setUser(null));
        return () => setUnauthorizedHandler(null);
    }, []);

    useEffect(() => {
        if (!tokenStore.get()) return;
        authApi
            .fetchCurrentAdmin()
            .then(setUser)
            .catch(() => setUser(null))
            .finally(() => setIsRestoring(false));
    }, []);

    const logIn = useCallback(async (email: string, password: string) => {
        setUser(await authApi.logIn(email, password));
    }, []);

    const logOut = useCallback(async () => {
        await authApi.logOut();
        setUser(null);
    }, []);

    const value = useMemo(() => ({ user, isRestoring, logIn, logOut }), [user, isRestoring, logIn, logOut]);

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
