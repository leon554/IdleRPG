const API_URL = (import.meta.env.VITE_API_URL as string | undefined) ?? "http://localhost:3001/api";
const TOKEN_KEY = "idlerpg-admin-token";

export class ApiError extends Error {
    constructor(public code: string, public status: number, public body: Record<string, unknown> = {}) {
        super(code);
    }
}

export const tokenStore = {
    get: () => localStorage.getItem(TOKEN_KEY),
    set: (token: string) => localStorage.setItem(TOKEN_KEY, token),
    clear: () => localStorage.removeItem(TOKEN_KEY),
};

let onUnauthorized: (() => void) | null = null;
export function setUnauthorizedHandler(handler: (() => void) | null) {
    onUnauthorized = handler;
}

export async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
    const token = tokenStore.get();
    let res: Response;
    try {
        res = await fetch(`${API_URL}${path}`, {
            ...init,
            headers: {
                "Content-Type": "application/json",
                ...(token ? { Authorization: `Bearer ${token}` } : {}),
                ...(init.headers as Record<string, string> | undefined),
            },
        });
    } catch {
        throw new ApiError("network_error", 0);
    }

    const body = await res.json().catch(() => ({}));
    const lostAdminAccess = res.status === 404 && body.error === "not_found" && path.startsWith("/admin/");
    if ((res.status === 401 || lostAdminAccess) && token) {
        tokenStore.clear();
        onUnauthorized?.();
    }
    if (!res.ok) throw new ApiError(body.error ?? "internal_error", res.status, body);
    return body as T;
}

export const post = <T>(path: string, body: unknown) => request<T>(path, { method: "POST", body: JSON.stringify(body) });

const MESSAGES: Record<string, string> = {
    network_error: "Can't reach the API.",
    invalid_credentials: "Email or password is incorrect.",
    rate_limited: "Too many requests. Try again shortly.",
    unauthorized: "Your session has expired. Log in again.",
    not_found: "This account doesn't have admin access.",
    user_not_found: "That player couldn't be found.",
    cannot_ban_admin: "Admins can't be banned.",
    user_not_banned: "That player isn't banned.",
    invalid_input: "Some of the details were invalid.",
    email_not_verified: "Verify this account's email in the game first.",
    account_banned: "This account is banned.",
};

export function errorMessage(e: unknown): string {
    if (e instanceof ApiError) return MESSAGES[e.code] ?? (e.status >= 500 ? "Something went wrong on the server." : "Something went wrong.");
    return "Something went wrong.";
}
