import type { AdminBanRequest, AdminUnbanRequest, AdminUserDetail } from "@idlerpg/shared";
import { apiPost, buildPath } from "./client";

export const playerListPath = (search: string, page: number) => buildPath("/admin/users", { search, page });

export const playerDetailPath = (userId: string) => buildPath("/admin/users/detail", { userId });

export const banPlayer = (request: AdminBanRequest) => apiPost<AdminUserDetail>("/admin/users/ban", request);

export const unbanPlayer = (request: AdminUnbanRequest) => apiPost<AdminUserDetail>("/admin/users/unban", request);
