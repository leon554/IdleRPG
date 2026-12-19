import { consolidateDuplicateEffects, type CategoryStats, type EffectId, type EffectStrength, type GlobalEffect } from "@idlerpg/shared";
import * as statsRepo from "./stats.repository.js";
import type { Connection } from "../../types/db.js";
import { db } from "../../db/index.js";

type EffectRow = { effectType: string | null; effectStregth: number | null };

const toEffect = ({ effectType, effectStregth }: EffectRow): EffectStrength | null =>
    effectType == null || effectStregth == null ? null : { id: effectType as EffectId, strength: effectStregth };

export async function getStatsPerCategory(userId: string): Promise<Record<string, CategoryStats>> {
    const rows = await statsRepo.findCategoryStatRows(userId)

    const stats: Record<string, CategoryStats> = {}
    for (const { categoryId, ...base } of rows) {
        stats[categoryId] =  base
    }
    return stats
}

export async function getCurrentEffectiveEffectsForCategory(userId: string, categoryId: string, conn: Connection = db, taskStart?: Date): Promise<EffectStrength[]>{
    const [equipmentEffects, globalEffects] = await Promise.all([
        statsRepo.findCategoryEffects(userId, categoryId, conn),
        statsRepo.findGlobalEffectsForCategory(categoryId, taskStart ?? new Date(), conn),
    ])

    const effects = [...equipmentEffects, ...globalEffects].flatMap((row) => toEffect(row) ?? []);
    return consolidateDuplicateEffects(effects)
}

export async function getVisibleGlobalEffects(): Promise<GlobalEffect[]> {
    const rows = await statsRepo.findVisibleGlobalEffects();
    return rows.flatMap(({ id, categoryId, startDate, expireryDate, ...row }) => {
        const effect = toEffect(row);
        return effect ? [{ id, effect, categoryId, startsAt: startDate.toISOString(), expiresAt: expireryDate.toISOString() }] : [];
    });
}
