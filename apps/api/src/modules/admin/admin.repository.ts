import { and, count, desc, eq, gt, ilike, or, sql, type SQL } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import { db } from "../../db/index.js";
import { firstOrNull } from "../../db/helpers.js";
import {
    categories, equipment, equipmentCollection, goldLedger, inventory, marketListing, rarity, recipes,
    resourceCollection, resourceGatheringGroup, resources, task, trades, users,
} from "../../db/schema.js";
import type { Connection } from "../../types/db.js";

const summaryColumns = {
    id: users.id,
    userName: users.userName,
    email: users.email,
    role: users.role,
    emailVerifiedAt: users.emailVerifiedAt,
    createdAt: users.createdAt,
    lastLoggedIn: users.lastLoggedIn,
    bannedAt: users.bannedAt,
    bannedUntil: users.bannedUntil,
};

const escapeLike = (term: string) => term.replace(/[\\%_]/g, (c) => `\\${c}`);

const searchFilter = (term: string | undefined): SQL | undefined => {
    if (!term) return undefined;
    const pattern = `%${escapeLike(term)}%`;
    return or(ilike(users.userName, pattern), ilike(users.email, pattern));
};

export async function searchUsers(term: string | undefined, limit: number, offset: number, conn: Connection = db) {
    const where = searchFilter(term);
    const [rows, [{ total }]] = await Promise.all([
        conn.select(summaryColumns).from(users).where(where).orderBy(desc(users.createdAt), users.id).limit(limit).offset(offset),
        conn.select({ total: count() }).from(users).where(where),
    ]);
    return { rows, total };
}

export async function findUser(userId: string, conn: Connection = db) {
    const rows = await conn
        .select({ ...summaryColumns, totalXp: users.totalXp, profileString: users.profileString, banReason: users.banReason })
        .from(users)
        .where(eq(users.id, userId));
    return firstOrNull(rows);
}

export async function lockUser(userId: string, conn: Connection) {
    const rows = await conn.select({ id: users.id, role: users.role, bannedAt: users.bannedAt }).from(users).where(eq(users.id, userId)).for("update");
    return firstOrNull(rows);
}

export async function findInventory(userId: string, conn: Connection = db) {
    const rows = await conn.select({ id: inventory.id, gold: inventory.gold, maxSpace: inventory.maxSpace }).from(inventory).where(eq(inventory.userId, userId));
    return firstOrNull(rows);
}

export async function findActiveTask(userId: string, conn: Connection = db) {
    const rows = await conn
        .select({
            recipeId: task.recipeId,
            name: sql<string>`coalesce(${recipes.name}, ${resourceGatheringGroup.name})`,
            categoryName: categories.name,
            completedCount: task.completedCount,
            craftCount: task.craftCount,
            startTime: task.startTime,
            lastClaimedAt: task.lastClaimedAt,
        })
        .from(task)
        .leftJoin(recipes, eq(recipes.id, task.recipeId))
        .leftJoin(resourceGatheringGroup, eq(resourceGatheringGroup.id, task.gatheringGroupId))
        .leftJoin(resources, eq(resources.id, resourceGatheringGroup.mainResourceId))
        .innerJoin(categories, sql`${categories.id} = coalesce(${recipes.categoryId}, ${resources.categoryId})`)
        .where(eq(task.userId, userId));
    return firstOrNull(rows);
}

export async function findLedger(userId: string, limit: number, conn: Connection = db) {
    return conn
        .select({ id: goldLedger.id, type: goldLedger.type, amount: goldLedger.amount, balanceAfter: goldLedger.balanceAfter, refId: goldLedger.refId, createdAt: goldLedger.createdAt })
        .from(goldLedger)
        .where(eq(goldLedger.userId, userId))
        .orderBy(desc(goldLedger.createdAt), desc(goldLedger.id))
        .limit(limit);
}

const itemName = sql<string>`coalesce(${resources.itemName}, ${equipment.name})`;

export async function findActiveListings(userId: string, limit: number, conn: Connection = db) {
    const targetUser = alias(users, "targetUser");
    return conn
        .select({
            id: marketListing.id,
            orderType: marketListing.orderType,
            resourceId: marketListing.resourceId,
            equipmentId: marketListing.equipmentId,
            itemName,
            rarityId: rarity.id,
            rarityName: rarity.name,
            originalQuantity: marketListing.originalQuantity,
            quantity: marketListing.quantity,
            unitPrice: marketListing.unitPrice,
            listedAt: marketListing.listedAt,
            expiresAt: marketListing.expiresAt,
            targetUserName: targetUser.userName,
        })
        .from(marketListing)
        .innerJoin(rarity, eq(rarity.id, marketListing.rarityId))
        .leftJoin(targetUser, eq(targetUser.id, marketListing.targetUserId))
        .leftJoin(resources, eq(resources.id, marketListing.resourceId))
        .leftJoin(equipment, eq(equipment.id, marketListing.equipmentId))
        .where(and(eq(marketListing.userId, userId), eq(marketListing.status, "active"), gt(marketListing.expiresAt, sql`now()`)))
        .orderBy(desc(marketListing.listedAt))
        .limit(limit);
}

export async function findTrades(userId: string, limit: number, conn: Connection = db) {
    const counterparty = alias(users, "counterparty");
    return conn
        .select({
            id: trades.id,
            sellerId: trades.sellerId,
            counterpartyName: counterparty.userName,
            resourceId: trades.resourceId,
            equipmentId: trades.equipmentId,
            itemName,
            rarityId: rarity.id,
            rarityName: rarity.name,
            quantity: trades.quantity,
            unitPrice: trades.unitPrice,
            tradedAt: trades.tradedAt,
            wasPrivate: trades.wasPrivate,
        })
        .from(trades)
        .innerJoin(rarity, eq(rarity.id, trades.rarityId))
        .leftJoin(resources, eq(resources.id, trades.resourceId))
        .leftJoin(equipment, eq(equipment.id, trades.equipmentId))
        .leftJoin(counterparty, sql`${counterparty.id} = case when ${trades.sellerId} = ${userId} then ${trades.buyerId} else ${trades.sellerId} end`)
        .where(or(eq(trades.sellerId, userId), eq(trades.buyerId, userId)))
        .orderBy(desc(trades.tradedAt), desc(trades.id))
        .limit(limit);
}

export async function findInventoryItems(inventoryId: string, conn: Connection = db) {
    const [resourceRows, equipmentRows] = await Promise.all([
        conn
            .select({ id: resources.id, name: resources.itemName, rarityId: rarity.id, rarityName: rarity.name, quantity: resourceCollection.quantity })
            .from(resourceCollection)
            .innerJoin(resources, eq(resources.id, resourceCollection.resourceId))
            .innerJoin(rarity, eq(rarity.id, resourceCollection.rarityId))
            .where(and(eq(resourceCollection.inventoryId, inventoryId), gt(resourceCollection.quantity, 0)))
            .orderBy(resources.itemName, rarity.tier),
        conn
            .select({ id: equipment.id, name: equipment.name, rarityId: rarity.id, rarityName: rarity.name, quantity: equipmentCollection.quantity })
            .from(equipmentCollection)
            .innerJoin(equipment, eq(equipment.id, equipmentCollection.equipmentId))
            .innerJoin(rarity, eq(rarity.id, equipmentCollection.rarityId))
            .where(and(eq(equipmentCollection.inventoryId, inventoryId), gt(equipmentCollection.quantity, 0)))
            .orderBy(equipment.name, rarity.tier),
    ]);
    return { resourceRows, equipmentRows };
}

export async function setBan(userId: string, reason: string, bannedAt: Date, bannedUntil: Date | null, conn: Connection) {
    await conn.update(users).set({ bannedAt, banReason: reason, bannedUntil }).where(eq(users.id, userId));
}

export async function clearBan(userId: string, conn: Connection) {
    await conn.update(users).set({ bannedAt: null, banReason: null, bannedUntil: null }).where(eq(users.id, userId));
}
