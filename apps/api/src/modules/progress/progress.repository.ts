import { and, asc, desc, eq, sql } from "drizzle-orm";
import { db } from "../../db/index.js";
import { firstOrNull } from "../../db/helpers.js";
import { categories, categoryLevel, users } from "../../db/schema.js";
import type { Connection } from "../../types/db.js";

export async function findCategoryProgress(userId: string, categoryId: string, conn: Connection = db) {
    const rows = await conn
        .select({ level: categoryLevel.level, xp: categoryLevel.xp, categoryId: categoryLevel.categoryId })
        .from(categoryLevel)
        .where(and(eq(categoryLevel.userId, userId), eq(categoryLevel.categoryId, categoryId)));

    return firstOrNull(rows)
}

export async function findAllCategoryProgress(userId: string, conn: Connection = db) {
    const rows = await conn
        .select({ level: categoryLevel.level, xp: categoryLevel.xp, categoryId: categoryLevel.categoryId })
        .from(categoryLevel)
        .where(eq(categoryLevel.userId, userId));

    return rows
}

export async function addCategoryXp(userId: string, categoryId: string, xpAmount: number, conn: Connection = db) {
    const [row] = await conn
        .insert(categoryLevel)
        .values({ userId, categoryId, xp: xpAmount })
        .onConflictDoUpdate({
            target: [categoryLevel.userId, categoryLevel.categoryId],
            set: { xp: sql`${categoryLevel.xp} + excluded.xp` },
        })
        .returning({ level: categoryLevel.level, xp: categoryLevel.xp });
    return row;
}

export async function updateCategoryLevel(userId: string, categoryId: string, level: number, conn: Connection = db) {
    await conn
        .update(categoryLevel)
        .set({ level })
        .where(and(eq(categoryLevel.userId, userId), eq(categoryLevel.categoryId, categoryId)));
}

export async function addTotalXp(userId: string, xpAmount: number, conn: Connection = db) {
    await conn
        .update(users)
        .set({ totalXp: sql`${users.totalXp} + ${xpAmount}` })
        .where(eq(users.id, userId));
}

const totalLevel = sql<number>`(
    (select count(*) from ${categories})
    + coalesce((select sum(${categoryLevel.level} - 1) from ${categoryLevel} where ${categoryLevel.userId} = ${users.id}), 0)
)::int`;

export async function findTopUsersByTotalXp(limit: number, conn: Connection = db) {
    return conn
        .select({ userId: users.id, userName: users.userName, totalXp: users.totalXp, totalLevel })
        .from(users)
        .orderBy(desc(users.totalXp), asc(users.createdAt), asc(users.id))
        .limit(limit);
}
