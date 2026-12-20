import { and, eq, sql } from "drizzle-orm";
import { expect } from "vitest";
import { db } from "../../../src/db/index.js";
import { goldLedger, inventory, marketListing, resourceCollection } from "../../../src/db/schema.js";

const total = (expression: ReturnType<typeof sql>) => sql<number>`coalesce(sum(${expression}), 0)::bigint`.mapWith(Number);

export async function goldOf(userId: string): Promise<number> {
    const [row] = await db.select({ gold: inventory.gold }).from(inventory).where(eq(inventory.userId, userId));
    return row?.gold ?? 0;
}

export async function resourceOf(userId: string, resourceId: string, rarityId: string): Promise<number> {
    const [row] = await db
        .select({ quantity: total(sql`${resourceCollection.quantity}`) })
        .from(resourceCollection)
        .innerJoin(inventory, eq(inventory.id, resourceCollection.inventoryId))
        .where(and(eq(inventory.userId, userId), eq(resourceCollection.resourceId, resourceId), eq(resourceCollection.rarityId, rarityId)));
    return row.quantity;
}

export async function totalInventoryGold(): Promise<number> {
    const [row] = await db.select({ gold: total(sql`${inventory.gold}`) }).from(inventory);
    return row.gold;
}

export async function escrowedGold(): Promise<number> {
    const [row] = await db
        .select({ gold: total(sql`${marketListing.unitPrice} * ${marketListing.quantity}`) })
        .from(marketListing)
        .where(and(eq(marketListing.orderType, "buy"), eq(marketListing.status, "active")));
    return row.gold;
}

export async function ledgerTotal(): Promise<number> {
    const [row] = await db.select({ gold: total(sql`${goldLedger.amount}`) }).from(goldLedger);
    return row.gold;
}

export async function ledgerTotalOfType(type: (typeof goldLedger.type.enumValues)[number]): Promise<number> {
    const [row] = await db.select({ gold: total(sql`${goldLedger.amount}`) }).from(goldLedger).where(eq(goldLedger.type, type));
    return row.gold;
}

export async function resourceInExistence(resourceId: string, rarityId: string): Promise<number> {
    const [held] = await db
        .select({ quantity: total(sql`${resourceCollection.quantity}`) })
        .from(resourceCollection)
        .where(and(eq(resourceCollection.resourceId, resourceId), eq(resourceCollection.rarityId, rarityId)));
    const [listed] = await db
        .select({ quantity: total(sql`${marketListing.quantity}`) })
        .from(marketListing)
        .where(and(eq(marketListing.orderType, "sell"), eq(marketListing.status, "active"), eq(marketListing.resourceId, resourceId), eq(marketListing.rarityId, rarityId)));
    return held.quantity + listed.quantity;
}

export async function expectLedgerMatchesInventories(): Promise<void> {
    expect(await totalInventoryGold()).toBe(await ledgerTotal());
}

export async function expectMarketGoldConserved(): Promise<void> {
    const held = (await totalInventoryGold()) + (await escrowedGold());
    const startedWith = await ledgerTotalOfType("opening-balance");
    const feesPaid = -(await ledgerTotalOfType("market-listing-fee"));
    expect(held).toBe(startedWith - feesPaid);
}

export async function expectBalancesNeverNegative(): Promise<void> {
    const [row] = await db.select({ lowest: sql<number>`coalesce(min(${inventory.gold}), 0)::bigint`.mapWith(Number) }).from(inventory);
    expect(row.lowest).toBeGreaterThanOrEqual(0);
}
