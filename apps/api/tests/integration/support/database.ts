import { getTableName, sql } from "drizzle-orm";
import { db } from "../../../src/db/index.js";
import {
    actions,
    categories,
    equipment,
    equipmentCategory,
    equipmentStats,
    equipmentType,
    gatheringGroupSecondaryResources,
    rarity,
    recipes,
    requiredResources,
    resourceGatheringGroup,
    resources,
    slots,
} from "../../../src/db/schema.js";

const REFERENCE_TABLES = new Set<string>(
    [
        actions,
        categories,
        equipment,
        equipmentCategory,
        equipmentStats,
        equipmentType,
        gatheringGroupSecondaryResources,
        rarity,
        recipes,
        requiredResources,
        resourceGatheringGroup,
        resources,
        slots,
    ].map(getTableName),
);

let playerTables: string[] | null = null;

async function findPlayerTables(): Promise<string[]> {
    const result = await db.execute<{ tablename: string }>(sql`select tablename from pg_tables where schemaname = 'public'`);
    return result.rows.map((r) => r.tablename).filter((name) => !REFERENCE_TABLES.has(name));
}

export async function resetPlayerData(): Promise<void> {
    playerTables ??= await findPlayerTables();
    if (playerTables.length === 0) return;
    const list = playerTables.map((name) => `"${name}"`).join(", ");
    await db.execute(sql.raw(`truncate table ${list} restart identity cascade`));
}
