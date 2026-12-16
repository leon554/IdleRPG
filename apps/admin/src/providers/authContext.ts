import { createContext } from "react";
import type { AdminUser } from "../api/auth";

export type AuthContextValue = {
    user: AdminUser | null;
    isRestoring: boolean;
    logIn: (email: string, password: string) => Promise<void>;
    logOut: () => Promise<void>;
};

export const AuthContext = createContext<AuthContextValue | null>(null);
