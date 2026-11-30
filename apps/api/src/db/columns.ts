import { getTableColumns, sql } from "drizzle-orm";
import { equipment, equipmentCategory } from "./schema.js";

const equipmentCategoryIds = sql<string[]>`coalesce((
    select array_agg(${equipmentCategory.categoryId} order by ${equipmentCategory.categoryId})
    from ${equipmentCategory}
    where ${equipmentCategory.equipmentId} = ${equipment.id}
), '{}')`;

export const equipmentColumns = {
    ...getTableColumns(equipment),
    categoryIds: equipmentCategoryIds,
};
