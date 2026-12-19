import type { AdminCreateGlobalEffectRequest, AdminDeleteGlobalEffectRequest, GlobalEffect } from "@idlerpg/shared";
import { apiPost } from "./client";

export const globalEffectsPath = "/admin/effects";

export const createGlobalEffect = (request: AdminCreateGlobalEffectRequest) =>
    apiPost<GlobalEffect[]>("/admin/effects/create", request);

export const deleteGlobalEffect = (request: AdminDeleteGlobalEffectRequest) =>
    apiPost<GlobalEffect[]>("/admin/effects/delete", request);
