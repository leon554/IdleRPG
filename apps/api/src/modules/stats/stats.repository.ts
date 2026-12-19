import { and, asc, eq, gte, isNull, lte, or, sql } from "drizzle-orm";
import { db } from "../../db/index.js";
import { categories, equipmentStats, equippedItem, globalEffects, slots } from "../../db/schema.js";
import type { Connection } from "../../types/db.js";

export async function findCategoryStatRows(userId: string, conn: Connection = db) {
    return conn
        .select({
            categoryId: categories.id,
            progress: sql<number>`${categories.baseProgress} + coalesce(sum(${equipmentStats.progress}), 0)`.mapWith(Number),
            quality: sql<number>`${categories.baseQuality} + coalesce(sum(${equipmentStats.quality}), 0)`.mapWith(Number),
            yield: sql<number>`${categories.baseYield} + coalesce(sum(${equipmentStats.yield}), 0)`.mapWith(Number),
            gatheringPoints: sql<number>`${categories.baseGatheringPoints} + coalesce(sum(${equipmentStats.gatheringPoints}), 0)`.mapWith(Number),
        })
        .from(categories)
        .leftJoin(slots, eq(slots.categoryId, categories.id))
        .leftJoin(
            equippedItem,
            and(eq(equippedItem.slotId, slots.id), eq(equippedItem.userId, userId)),
        )
        .leftJoin(
            equipmentStats,
            and(
                eq(equipmentStats.equipmentId, equippedItem.equipmentId),
                eq(equipmentStats.rarityId, equippedItem.rarityId),
            ),
        )
        .groupBy(categories.id);
}

export async function findCategoryEffects(userId: string, categoryId: string, conn: Connection = db) {
    return conn
        .select({
            effectType: equipmentStats.effectType,
            effectStregth: sql<number>`coalesce(sum(${equipmentStats.effectStregth}), 0)`.mapWith(Number),
        })
        .from(categories)
        .leftJoin(slots, eq(slots.categoryId, categories.id))
        .leftJoin(
            equippedItem,
            and(eq(equippedItem.slotId, slots.id), eq(equippedItem.userId, userId)),
        )
        .leftJoin(
            equipmentStats,
            and(
                eq(equipmentStats.equipmentId, equippedItem.equipmentId),
                eq(equipmentStats.rarityId, equippedItem.rarityId),
            ),
        )
        .where(eq(categories.id, categoryId))
        .groupBy(equipmentStats.effectType);
}

export async function findGlobalEffectsForCategory(categoryId: string, startedBy: Date, conn: Connection = db) {
    return conn
        .select({
            effectType: globalEffects.effectType,
            effectStregth: globalEffects.effectStregth
        })
        .from(globalEffects)
        .where(and(
            gte(globalEffects.expireryDate, new Date),
            lte(globalEffects.startDate, startedBy),
            or(
                eq(globalEffects.category, categoryId),
                isNull(globalEffects.category)
            )
        ))
}

export async function findVisibleGlobalEffects(conn: Connection = db) {
    return conn
        .select({
            id: globalEffects.id,
            effectType: globalEffects.effectType,
            effectStregth: globalEffects.effectStregth,
            categoryId: globalEffects.category,
            startDate: globalEffects.startDate,
            expireryDate: globalEffects.expireryDate,
        })
        .from(globalEffects)
        .where(gte(globalEffects.expireryDate, new Date))
        .orderBy(asc(globalEffects.startDate));
}
