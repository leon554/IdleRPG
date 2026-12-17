const API_URL = (import.meta.env.VITE_API_URL as string | undefined) ?? "http://localhost:3001/api";
const TOKEN_KEY = "idlerpg-admin-token";

export class ApiError extends Error {
    constructor(
        public readonly code: string,
        public readonly status: number,
        public readonly requestId?: string,
    ) {
        super(code);
    }
}

export const tokenStore = {
    get: () => localStorage.getItem(TOKEN_KEY),
    set: (token: string) => localStorage.setItem(TOKEN_KEY, token),
    clear: () => localStorage.removeItem(TOKEN_KEY),
};

let unauthorizedHandler: (() => void) | null = null;

export function setUnauthorizedHandler(handler: (() => void) | null) {
    unauthorizedHandler = handler;
}

type QueryValue = string | number | undefined;

export function buildPath(path: string, params: Record<string, QueryValue>): string {
    const query = new URLSearchParams();
    for (const [key, value] of Object.entries(params)) {
        if (value !== undefined && value !== "") query.set(key, String(value));
    }
    const queryString = query.toString();
    return queryString ? `${path}?${queryString}` : path;
}

function isLostAdminAccess(path: string, status: number, body: { error?: string }) {
    return status === 404 && body.error === "not_found" && path.startsWith("/admin/");
}

type RequestOptions = {
    method?: "GET" | "POST";
    body?: unknown;
    signal?: AbortSignal;
};

async function request<T>(path: string, { method = "GET", body, signal }: RequestOptions = {}): Promise<T> {
    const token = tokenStore.get();
    let response: Response;
    try {
        response = await fetch(`${API_URL}${path}`, {
            method,
            signal,
            body: body === undefined ? undefined : JSON.stringify(body),
            headers: {
                "Content-Type": "application/json",
                ...(token ? { Authorization: `Bearer ${token}` } : {}),
            },
        });
    } catch {
        throw new ApiError("network_error", 0);
    }

    const json = await response.json().catch(() => ({}));
    if (token && (response.status === 401 || isLostAdminAccess(path, response.status, json))) {
        tokenStore.clear();
        unauthorizedHandler?.();
    }
    if (!response.ok) throw new ApiError(json.error ?? "internal_error", response.status, json.requestId);
    return json as T;
}

export const apiGet = <T>(path: string, signal?: AbortSignal) => request<T>(path, { signal });

export const apiPost = <T>(path: string, body: unknown) => request<T>(path, { method: "POST", body });
