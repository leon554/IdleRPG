import { clearToken, getToken, saveToken } from "@/auth/token";
import { unregisterPush } from "@/lib/push";
import { getAuthState } from "@/auth/util";
import { request, setAccountStatusHandler, setUnauthorizedHandler } from "@/lib/api-service-layer/util";
import { isApiError } from "@/lib/api-service-layer/errors";
import { loadInventory, setInventoryGold } from "@/stores/inventory";
import { AuthState, User, type BanFields, type UpdateProfileStringRequest, type UpdateProfileStringResult } from "@idlerpg/shared";
import {createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode,} from "react";

const DEFAULT_RESEND_COOLDOWN_MS = 60 * 1000;

type SendCodeResult = { sent: boolean; retryAfter: number };

const resendAvailableAtFrom = ({ retryAfter }: SendCodeResult) => Date.now() + retryAfter * 1000;

export type PublicUser = Omit<User, "passwordHash" | "emailVerifiedAt" | keyof BanFields> & BanFields<string> & {
  emailVerifiedAt: string | null;
};

type AuthContextType = {
  user: PublicUser | null;
  isLoading: boolean;        
  authState: AuthState;
  resendAvailableAt: number;  

  signUp: (userName: string, email: string, password: string, profileString: string) => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  verifyEmail: (code: string) => Promise<void>;
  resendCode: () => Promise<void>;
  requestPasswordReset: (email: string) => Promise<number>;
  resetPassword: (email: string, code: string, password: string) => Promise<void>;
  logOut: () => Promise<void>;
  deleteAccount: (password: string) => Promise<void>;
  updateProfileString: (profileString: string) => Promise<void>;
  reloadUser: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<PublicUser | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [resendAvailableAt, setResendAvailableAt] = useState(0);
    const authState = useMemo(() => getAuthState(user), [user]);

    const loadUser = useCallback(async () => {
        const me = await request<PublicUser>("/auth/get-user");
        setUser(me);
    }, []);

    useEffect(() => {
        setUnauthorizedHandler(() => setUser(null));
        return () => setUnauthorizedHandler(null);
    }, []);

    const reloadingUser = useRef(false);
    useEffect(() => {
        setAccountStatusHandler(() => {
            if (reloadingUser.current) return;
            reloadingUser.current = true;
            loadUser()
                .catch(() => {})
                .finally(() => { reloadingUser.current = false; });
        });
        return () => setAccountStatusHandler(null);
    }, [loadUser]);

    useEffect(() => {
        (async () => {
            try {
                if (await getToken()) await loadUser();
            } catch {
                await clearToken();
                setUser(null);
            } finally {
                setIsLoading(false);
            }
        })();
    }, [loadUser]);

    const signUp = useCallback(async (userName: string, email: string, password: string, profileString: string) => {
        const { token } = await request<{ token: string }>("/auth/signup", {
            method: "POST",
            body: JSON.stringify({ userName, email, password, profileString }),
        });
        await saveToken(token);
        await loadUser();
        setResendAvailableAt(Date.now() + DEFAULT_RESEND_COOLDOWN_MS); 
    },[loadUser],);

    const login = useCallback(async (email: string, password: string) => {
        const { token } = await request<{ token: string }>("/auth/login", {
            method: "POST",
            body: JSON.stringify({ email, password }),
        });
        await saveToken(token);
        await loadUser();
    },[loadUser],);

    const verifyEmail = useCallback(async (code: string) => {
        await request("/auth/verify-email-code", {
            method: "POST",
            body: JSON.stringify({ emailCode: code }),
        });
        setUser((prev) => (prev ? { ...prev, emailVerifiedAt: new Date().toISOString() } : prev));
    }, []);

    const resendCode = useCallback(async () => {
        const result = await request<SendCodeResult>("/auth/send-new-email-code", { method: "POST" });
        setResendAvailableAt(resendAvailableAtFrom(result));
    }, []);

    const requestPasswordReset = useCallback(async (email: string) => {
        const result = await request<SendCodeResult>("/auth/forgot-password", {
            method: "POST",
            body: JSON.stringify({ email }),
        });
        return resendAvailableAtFrom(result);
    }, []);

    const resetPassword = useCallback(async (email: string, code: string, password: string) => {
        await request("/auth/reset-password", {
            method: "POST",
            body: JSON.stringify({ email, code, password }),
        });
    }, []);

    const logOut = useCallback(async () => {
        await unregisterPush().catch(() => {});
        await request("/auth/logout", { method: "POST" });
        clearToken()
        setUser(null)
    }, []);

    const deleteAccount = useCallback(async (password: string) => {
        await request("/auth/delete-account", {
            method: "POST",
            body: JSON.stringify({ password }),
        });
        await clearToken();
        setUser(null);
    }, []);

    const updateProfileString = useCallback(async (profileString: string) => {
        const body: UpdateProfileStringRequest = { profileString };
        try {
            const result = await request<UpdateProfileStringResult>("/auth/profile-string", {
                method: "PATCH",
                body: JSON.stringify(body),
            });
            setUser((prev) => (prev ? { ...prev, profileString: result.profileString } : prev));
            setInventoryGold(result.gold);
        } catch (error) {
            if (isApiError(error, "not_enough_gold")) await loadInventory().catch(() => {});
            throw error;
        }
    }, []);

    const value = useMemo<AuthContextType>(
        () => ({
            user,
            isLoading,
            authState,
            resendAvailableAt,
            signUp,
            login,
            verifyEmail,
            resendCode,
            requestPasswordReset,
            resetPassword,
            logOut,
            deleteAccount,
            updateProfileString,
            reloadUser: loadUser,
        }),
        [
            user, isLoading, authState, resendAvailableAt, signUp, login, verifyEmail, resendCode,
            requestPasswordReset, resetPassword, logOut, deleteAccount, updateProfileString, loadUser,
        ],
    );

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
    return ctx;
}