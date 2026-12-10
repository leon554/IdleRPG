import { and, getTableColumns, inArray, notInArray, sql, type SQL } from "drizzle-orm";
import type { PgColumn, PgInsertValue, PgTable } from "drizzle-orm/pg-core";
import {  ACTIONS, CATEGORIES, EQUIPMENT, EQUIPMENT_TYPES,GATHERING_GROUPS, RARITIES, RECIPES, RESOURCES, SLOTS, type EquipmentStatsDef, type RarityId, type ResourceId,} from "@idlerpg/shared";
import { db } from "./index.js";
import { actions, categories, equipment, equipmentCategory, equipmentStats, equipmentType, gatheringGroupSecondaryResources, rarity, recipes, requiredResources, resourceGatheringGroup, resources, slots,} from "./schema.js";
import type { Tx } from "../types/db.js";


function updateAllExcept<T extends PgTable>(table: T, keys: string[]): Record<string, SQL> {
    const columns = getTableColumns(table);
    return Object.fromEntries(
        Object.entries(columns)
          .filter(([prop]) => !keys.includes(prop))
          .map(([prop, column]) => [prop, sql.raw(`excluded."${column.name}"`)]),
    );
}

function rows<T extends object>(data: Record<string, T>) {
   return Object.entries(data).map(([id, def]) => ({ id, ...def }));
}

async function replaceChildRows<T extends PgTable>(tx: Tx, table: T, parentColumn: PgColumn, parentIds: string[], childRows: PgInsertValue<T>[]) {
    await tx.delete(table).where(inArray(parentColumn, parentIds));
    if (childRows.length > 0) await tx.insert(table).values(childRows);
}

async function seed() {
    await db.transaction(async (tx) => {
        await tx.insert(rarity).values(rows(RARITIES))
            .onConflictDoUpdate({ target: rarity.id, set: updateAllExcept(rarity, ["id"]) });

        await tx.insert(categories).values(rows(CATEGORIES))
            .onConflictDoUpdate({ target: categories.id, set: updateAllExcept(categories, ["id"]) });

        await tx.insert(equipmentType).values(rows(EQUIPMENT_TYPES))
            .onConflictDoUpdate({ target: equipmentType.id, set: updateAllExcept(equipmentType, ["id"]) });

        await tx.insert(actions).values(rows(ACTIONS))
            .onConflictDoUpdate({ target: actions.id, set: updateAllExcept(actions, ["id"]) });

        await tx.insert(resources)
            .values(Object.entries(RESOURCES).map(([id, { category, itemName, ...rest }]) => ({
                id, categoryId: category, itemName, ...rest,
            })))
          .onConflictDoUpdate({ target: resources.id, set: updateAllExcept(resources, ["id"]) });

        await tx.insert(slots)
            .values(Object.entries(SLOTS).map(([id, { category, equipmentType: type, name, sortOrder }]) => ({
               id, categoryId: category, equipmentTypeId: type, name, sortOrder,
            })))
            .onConflictDoUpdate({ target: slots.id, set: updateAllExcept(slots, ["id"]) });


        await tx.insert(equipment)
            .values(Object.entries(EQUIPMENT).map(([id, { type, name, tier, levelRequirement, vendorPrice }]) => ({
                id, typeId: type, name, tier, levelRequirement, vendorPrice,
            })))
            .onConflictDoUpdate({ target: equipment.id, set: updateAllExcept(equipment, ["id"]) });

        await replaceChildRows(tx, equipmentCategory, equipmentCategory.equipmentId, Object.keys(EQUIPMENT),
            Object.entries(EQUIPMENT).flatMap(([equipmentId, { categories }]) =>
                categories.map((categoryId) => ({ equipmentId, categoryId })),
            ),
        );
          
        await tx.insert(resourceGatheringGroup)
            .values(Object.entries(GATHERING_GROUPS).map(([id, { mainResource, levelRequirement, xpRequirement, name }]) => ({
                id, mainResourceId: mainResource, levelRequirement, xpRequirement, name
            })))
            .onConflictDoUpdate({
                target: resourceGatheringGroup.id,
                set: updateAllExcept(resourceGatheringGroup, ["id"]),
            });

        await tx.insert(recipes)
            .values(Object.entries(RECIPES).map(([id, { name, category, output, outputQuantity, levelRequirement, tier, progressRequirement, qualityRequirement }]) => ({
                id, name, categoryId: category,
                outputEquipmentId: "equipment" in output ? output.equipment : null,
                outputResourceId: "resource" in output ? output.resource : null,
                outputQuantity, levelRequirement, tier, progressRequirement, qualityRequirement,
            })))
            .onConflictDoUpdate({ target: recipes.id, set: updateAllExcept(recipes, ["id"]) });

        for (const [equipmentId, def] of Object.entries(EQUIPMENT)) {
            const statRows = (Object.entries(def.stats) as [RarityId, EquipmentStatsDef][]).map(([rarityId, stats]) => ({
                equipmentId, rarityId, ...stats,
            }));
            await tx.delete(equipmentStats).where(and(
                inArray(equipmentStats.equipmentId, [equipmentId]),
                notInArray(equipmentStats.rarityId, statRows.map((r) => r.rarityId)),
            ));
            if (statRows.length > 0) {
                await tx.insert(equipmentStats).values(statRows)
                    .onConflictDoUpdate({ target: [equipmentStats.equipmentId, equipmentStats.rarityId], set: updateAllExcept(equipmentStats, ["equipmentId", "rarityId"]) });
            }
        }

        await replaceChildRows(tx, requiredResources, requiredResources.recipeId, Object.keys(RECIPES),
            Object.entries(RECIPES).flatMap(([recipeId, def]) =>
                (Object.entries(def.inputs) as [ResourceId, number][]).map(([resourceId, amount]) => ({
                    recipeId, resourceId, amount,
                })),
            ),
        );

        await replaceChildRows(tx, gatheringGroupSecondaryResources, gatheringGroupSecondaryResources.gatheringGroupId, Object.keys(GATHERING_GROUPS),
            Object.entries(GATHERING_GROUPS).flatMap(([gatheringGroupId, def]) =>
                (Object.entries(def.secondary) as [ResourceId, number][]).map(([resourceId, dropChance]) => ({
                    gatheringGroupId, resourceId, dropChance,
                })),
            ),
        );

        await tx.delete(recipes).where(notInArray(recipes.id, Object.keys(RECIPES)));
        await tx.delete(resourceGatheringGroup).where(notInArray(resourceGatheringGroup.id, Object.keys(GATHERING_GROUPS)));
        await tx.delete(slots).where(notInArray(slots.id, Object.keys(SLOTS)));
        await tx.delete(equipment).where(notInArray(equipment.id, Object.keys(EQUIPMENT)));
        await tx.delete(resources).where(notInArray(resources.id, Object.keys(RESOURCES)));
        await tx.delete(equipmentType).where(notInArray(equipmentType.id, Object.keys(EQUIPMENT_TYPES)));
        await tx.delete(categories).where(notInArray(categories.id, Object.keys(CATEGORIES)));
    });
}

seed()
    .then(() => {
        console.log("Seed complete");
        process.exit(0);
    })
    .catch((err) => {
        console.error("Seed failed", err);
        process.exit(1);
    });