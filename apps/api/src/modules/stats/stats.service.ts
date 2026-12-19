import type { CategoryStats } from "@idlerpg/shared";
import * as statsRepo from "./stats.repository.js";
import type { Connection } from "../../types/db.js";

import { db } from "../../db/index.js";
import { consolidateDuplicateEffects, type EffectId, type EffectStrength } from "@idlerpg/shared/src/gameData/effects.js";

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

    const effects =  [...equipmentEffects, ...globalEffects].flatMap(e =>
        e.effectType == null || e.effectStregth == null
            ? []
            : [{ id: e.effectType as EffectId, strength: e.effectStregth }]
    )

    return consolidateDuplicateEffects(effects)
}