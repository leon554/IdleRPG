import type { Role } from "@idlerpg/shared";
import { ApiError, apiGet, apiPost, tokenStore } from "./client";

export type AdminUser = {
    id: string;
    userName: string;
    email: string;
    role: Role;
};

export async function logOut(): Promise<void> {
    await apiPost("/auth/logout", {}).catch(() => undefined);
    tokenStore.clear();
}

export async function fetchCurrentAdmin(): Promise<AdminUser> {
    const user = await apiGet<AdminUser>("/auth/get-user");
    if (user.role !== "admin") {
        await logOut();
        throw new ApiError("not_found", 404);
    }
    return user;
}

export async function logIn(email: string, password: string): Promise<AdminUser> {
    const { token } = await apiPost<{ token: string }>("/auth/login", { email, password });
    tokenStore.set(token);
    return fetchCurrentAdmin();
}
