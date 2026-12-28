import { db } from "../../db/index.js";
import { withTransaction } from "../../db/transaction.js";
import { badRequest, conflict, notFound } from "../../http/errors.js";
import type { Connection } from "../../types/db.js";
import * as inventoryRepo from "./inventory.repository.js";
import { slotPrice, unitSellPrice, type Inventory, type VendorSellRequest, type VendorSellResult } from "@idlerpg/shared";
import type { GoldEntry, OwnedResource } from "./inventory.types.js";
import { INVENTORY } from "../../constants.js";


async function getUserInventoryId(userId: string, conn: Connection = db): Promise<string> {
    const inventoryId = await inventoryRepo.findUserInventoryId(userId, conn);
    if (!inventoryId) throw notFound("inventory_not_found");
    return inventoryId
}

export async function getOwnedResources(userId: string, resourceIds: string[], conn: Connection = db): Promise<OwnedResource[]> {
    const inventoryId = await getUserInventoryId(userId, conn);
    return inventoryRepo.findOwnedResources(inventoryId, resourceIds, conn);
}

export async function getOrCreateInventoryId(userId: string, conn: Connection = db): Promise<string> {
    await inventoryRepo.insertInventoryIfMissing(userId, INVENTORY.DEFAULT_MAX_SPACE, conn);
    return getUserInventoryId(userId, conn);
}

export async function addResources(
    userId: string,
    stacks: { resourceId: string; rarityId: string; amount: number }[],
    conn: Connection = db,
) {
    if (stacks.length === 0) return
    const inventoryId = await getOrCreateInventoryId(userId, conn);
    await inventoryRepo.addToResourceStacks(inventoryId, stacks, conn);
}

export async function addEquipment(
    userId: string,
    stacks: { equipmentId: string; rarityId: string; amount: number }[],
    conn: Connection = db,
) {
    if (stacks.length === 0) return
    const inventoryId = await getOrCreateInventoryId(userId, conn);
    await inventoryRepo.addToEquipmentStacks(inventoryId, stacks, conn);
}

export async function getEquipmentStacks(userId: string, conn: Connection = db) {
    const inventoryId = await inventoryRepo.findUserInventoryId(userId, conn);
    return inventoryId ? inventoryRepo.findEquipmentStacks(inventoryId, conn) : [];
}

export async function takeEquipment(userId: string, equipmentId: string, rarityId: string, amount: number, conn: Connection = db) {
    const inventoryId = await inventoryRepo.findUserInventoryId(userId, conn);
    if (!inventoryId) throw badRequest("not_enough_items", { equipmentId, rarityId });

    const remaining = await inventoryRepo.takeFromStack(inventoryId, "equipment", equipmentId, rarityId, amount, conn);
    if (remaining === null) throw badRequest("not_enough_items", { equipmentId, rarityId });
    if (remaining === 0) await inventoryRepo.deleteEmptyStack(inventoryId, "equipment", equipmentId, rarityId, conn);
}

export async function takeResources(
    userId: string,
    stacks: { resourceId: string; rarityId: string; amount: number }[],
    conn: Connection = db,
) {
    const inventoryId = await getUserInventoryId(userId, conn);

    for (const { resourceId, rarityId, amount } of stacks) {
        if (amount <= 0) continue;
        const remaining = await inventoryRepo.takeFromStack(inventoryId, "resource", resourceId, rarityId, amount, conn);
        if (remaining === null) throw badRequest("not_enough_resources", { resourceId, rarityId });
        if (remaining === 0) await inventoryRepo.deleteEmptyStack(inventoryId, "resource", resourceId, rarityId, conn);
    }
}

export async function takeGold(userId: string, amount: number, entry: GoldEntry, conn: Connection = db) {
    if (amount < 0) throw badRequest("negative_gold_amount", { userId, amount })
    const inventoryId = await getUserInventoryId(userId, conn);

    const remaining = await inventoryRepo.takeGold(inventoryId, amount, conn)
    if (remaining === null) throw badRequest("not_enough_gold", { needed: amount });

    if (amount > 0) await inventoryRepo.insertGoldLedgerRows([{ userId, ...entry, amount: -amount, balanceAfter: remaining }], conn)
    return {remainingGold: remaining}
}

export async function getSpace(userId: string, conn: Connection = db): Promise<{ used: number; max: number }> {
    const inv = await inventoryRepo.findInventoryByUser(userId, conn);
    if (!inv) return { used: 0, max: INVENTORY.DEFAULT_MAX_SPACE };
    return { used: await inventoryRepo.countDistinctItems(inv.id, conn), max: inv.maxSpace };
}

export async function assertRoomFor(userId: string, itemType: "resource" | "equipment", itemId: string, conn: Connection = db) {
    const inventoryId = await getOrCreateInventoryId(userId, conn);
    if (await inventoryRepo.holdsItem(inventoryId, itemType, itemId, conn)) return;

    const { used, max } = await getSpace(userId, conn);
    if (used >= max) throw conflict("inventory_full", { used, max });
}

export async function getInventory(userId: string): Promise<Inventory> {
    const inv = await inventoryRepo.findInventoryByUser(userId);
    if (!inv) {
        return { gold: 0, maxSpace: INVENTORY.DEFAULT_MAX_SPACE, usedSpace: 0, resources: [], equipment: [] };
    }

    const [resourceRows, equipmentRows] = await Promise.all([
        inventoryRepo.findResourceStacks(inv.id),
        inventoryRepo.findEquipmentStacks(inv.id),
    ]);

    const size = new Set<string>()
    resourceRows.forEach(r => size.add(r.resource.id))
    equipmentRows.forEach(e => size.add(e.equipment.id))

    return {
        gold: inv.gold,
        maxSpace: inv.maxSpace,
        usedSpace: size.size,
        resources: resourceRows.map((r) => ({ type: "resource", ...r })),
        equipment: equipmentRows.map((e) => ({ type: "equipment", ...e })),
    };
}


export async function sellStack(userId: string, { itemType, itemId, rarityId, quantity }: VendorSellRequest): Promise<VendorSellResult> {
    return withTransaction(async (tx) => {
        const inventoryId = await inventoryRepo.findUserInventoryId(userId, tx);
        if (!inventoryId) throw badRequest("not_enough_items"); 

        const priceInfo = await inventoryRepo.findSellPriceInfo(itemType, itemId, rarityId, tx);
        if (!priceInfo) throw badRequest("not_enough_items"); 

        const remainingQuantity = await inventoryRepo.takeFromStack(inventoryId, itemType, itemId, rarityId, quantity, tx);
        if (remainingQuantity === null) throw badRequest("not_enough_items");
        if (remainingQuantity === 0) await inventoryRepo.deleteEmptyStack(inventoryId, itemType, itemId, rarityId, tx);

        const goldEarned = unitSellPrice(priceInfo.vendorPrice, priceInfo.tier) * quantity;
        const gold = await inventoryRepo.addGold(inventoryId, goldEarned, tx);
        if (goldEarned > 0) await inventoryRepo.insertGoldLedgerRows([{ userId, type: "vendor-sell", amount: goldEarned, balanceAfter: gold }], tx);

        return { goldEarned, gold, remainingQuantity };
    });
}

export async function addGold(userId: string, amount: number, entry: GoldEntry, conn: Connection = db): Promise<number> {
    if (amount < 0) throw badRequest("negative_gold_amount", { userId, amount })
    const inventoryId = await getOrCreateInventoryId(userId, conn);
    const gold = await inventoryRepo.addGold(inventoryId, amount, conn);
    if (amount > 0) await inventoryRepo.insertGoldLedgerRows([{ userId, ...entry, amount, balanceAfter: gold }], conn);
    return gold;
}

export async function forfeitAllGold(userId: string, conn: Connection) {
    const gold = await inventoryRepo.lockInventoryGold(userId, conn);
    if (gold > 0) await takeGold(userId, gold, { type: "account-deleted" }, conn);
}

export async function addGoldToUsers(payouts: { userId: string; amount: number }[], entry: GoldEntry, conn: Connection = db): Promise<void> {
    const seen = new Set<string>()
    for (const { userId, amount } of payouts) {
        if (seen.has(userId)) throw badRequest("duplicate_user", { userId })
        if (amount < 0) throw badRequest("negative_gold_amount", { userId, amount })
        seen.add(userId)
    }

    const nonZero = payouts.filter(({ amount }) => amount > 0)
    const balances = await inventoryRepo.addGoldToInventories(nonZero, INVENTORY.DEFAULT_MAX_SPACE, conn)
    const balanceByUser = new Map(balances.map(({ userId, gold }) => [userId, gold]))
    await inventoryRepo.insertGoldLedgerRows(
        nonZero.map(({ userId, amount }) => ({ userId, ...entry, amount, balanceAfter: balanceByUser.get(userId)! })),
        conn,
    )
}


export async function increaseMaxSpace(userId: string, conn: Connection = db) {
    return withTransaction(async (tx) => {
        const inv = await inventoryRepo.findInventoryByUser(userId, tx);
        if (!inv) throw notFound("inventory_not_found");

        const maxSpace = await inventoryRepo.increaseInventorySpace(userId, INVENTORY.SPACE_INCREASE_STEP, tx);
        if (maxSpace === null) throw conflict("inventory_space_maxed", { max: INVENTORY.BOUGHT_MAX_SPACE });

        const goldCost = slotPrice(maxSpace);
        const { remainingGold } = await takeGold(userId, goldCost, { type: "inventory-upgrade" }, tx);

        return { maxSpace, gold: remainingGold, goldCost };
    }, { conn });
}
