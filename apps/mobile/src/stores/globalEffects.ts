import { createStore } from "@/lib/store";
import { request } from "@/lib/api-service-layer/util";
import type { GlobalEffect } from "@idlerpg/shared";

type GlobalEffectsState = {
    effects: GlobalEffect[];
    status: "idle" | "loading" | "ready" | "error";
};

export const globalEffectsStore = createStore<GlobalEffectsState>({ effects: [], status: "idle" });

export const loadGlobalEffects = async () => {
    globalEffectsStore.setState({ status: "loading" });
    try {
        const effects = await request<GlobalEffect[]>("/gamedata/effects");
        globalEffectsStore.setState({ effects, status: "ready" });
    } catch (error) {
        globalEffectsStore.setState({ status: "error" });
        throw error;
    }
};

export const isGlobalEffectActive = (effect: GlobalEffect, now: number) =>
    Date.parse(effect.startsAt) <= now && Date.parse(effect.expiresAt) > now;
