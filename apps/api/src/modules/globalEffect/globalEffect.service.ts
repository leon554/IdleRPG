import { MAX_CYCLE_SPEED_BOOST, type CategoryId, type EffectId, type GlobalEffect, type GlobalEffectDurationHours } from "@idlerpg/shared";
import { withTransaction } from "../../db/transaction.js";
import { badRequest, notFound } from "../../http/errors.js";
import { HOUR_MS } from "../../constants.js";
import { getVisibleGlobalEffects } from "../stats/stats.service.js";
import * as notificationService from "../notification/notification.service.js";
import * as globalEffectRepo from "./globalEffect.repository.js";

type CreateGlobalEffectInput = {
    effectId: EffectId;
    percent: number;
    categoryId: CategoryId | null;
    startsAt: Date | null;
    durationHours: GlobalEffectDurationHours;
};

const toStrength = (effectId: EffectId, percent: number) =>
    effectId === "cycle_boost" ? Math.min(percent / 100, MAX_CYCLE_SPEED_BOOST) : percent / 100;

export const listGlobalEffects = (): Promise<GlobalEffect[]> => getVisibleGlobalEffects();

export async function createGlobalEffect({ effectId, percent, categoryId, startsAt, durationHours }: CreateGlobalEffectInput) {
    const now = new Date();
    const start = startsAt ?? now;
    const end = new Date(start.getTime() + durationHours * HOUR_MS);
    if (end <= now) throw badRequest("invalid_input");

    const strength = toStrength(effectId, percent);
    await withTransaction(async (tx) => {
        const id = await globalEffectRepo.insertGlobalEffect({
            effectType: effectId,
            effectStregth: strength,
            category: categoryId,
            startDate: start,
            expireryDate: end,
        }, tx);
        await notificationService.announceGlobalEffect({
            id,
            effect: { id: effectId, strength },
            categoryId,
            startsAt: start.toISOString(),
            expiresAt: end.toISOString(),
        }, tx);
    });
    return listGlobalEffects();
}

export async function deleteGlobalEffect(id: string) {
    await withTransaction(async (tx) => {
        const deleted = await globalEffectRepo.deleteGlobalEffect(id, tx);
        if (!deleted) throw notFound("global_effect_not_found");
        await notificationService.withdrawGlobalEffect(id, tx);
    });
    return listGlobalEffects();
}
