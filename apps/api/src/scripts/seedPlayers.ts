import { randomBytes } from "node:crypto";
import { and, eq, inArray, isNull, like, max, min, or } from "drizzle-orm";
import { CATEGORIES, EQUIPMENT, RARITIES, RESOURCES, levelForXp, listingFee, randomProfileString, xpForLevel, type MarketOrder } from "@idlerpg/shared";
import { db, pool } from "../db/index.js";
import { marketListing, users } from "../db/schema.js";
import { withTransaction } from "../db/transaction.js";
import type { Connection } from "../types/db.js";
import { hashPassword } from "../modules/auth/auth.crypto.js";
import { isInappropriateUserName } from "../modules/auth/auth.usernameFilter.js";
import * as authRepo from "../modules/auth/auth.repository.js";
import * as inventoryService from "../modules/inventory/inventory.service.js";
import * as progressService from "../modules/progress/progress.service.js";
import * as marketService from "../modules/market/market.service.js";

const EMAIL_DOMAIN = "players.idlesmith.app";
const MAX_SEEDED_LEVEL = 24;
const MAX_SEEDED_TIER = 2;

type Order = { side: "sell" | "buy"; item: string; rarity?: string; quantity: number; price: number };
type SeedPlayer = { userName: string; skills: Record<string, number>; spareGold: number; orders: Order[] };

const sell = (item: string, quantity: number, price: number, rarity = "common"): Order => ({ side: "sell", item, rarity, quantity, price });
const buy = (item: string, quantity: number, price: number, rarity = "common"): Order => ({ side: "buy", item, rarity, quantity, price });

const PLAYERS: SeedPlayer[] = [
    {
        userName: "mossy_pick",
        skills: { mining: 18, smithing: 12, jewelcrafting: 6 },
        spareGold: 640,
        orders: [sell("iron", 40, 9), sell("cobalt", 25, 19), sell("quartz", 12, 15), sell("iron_bar", 15, 28), sell("cobalt_bar", 6, 64), buy("coal", 30, 10)],
    },
    {
        userName: "IronWren",
        skills: { smithing: 21, tooling: 16, mining: 9 },
        spareGold: 1420,
        orders: [sell("iron_bar", 20, 26), sell("cobalt_bar", 10, 58), sell("iron_pickaxe", 1, 65), sell("cobalt_pickaxe", 1, 210), sell("cobalt_hammer", 1, 480, "uncommon"), buy("cobalt", 40, 16)],
    },
    {
        userName: "tobyforges",
        skills: { tooling: 13, smithing: 10 },
        spareGold: 310,
        orders: [sell("iron_axe", 2, 55), sell("iron_sickle", 1, 48), sell("cobalt_axe", 1, 190), sell("iron_lantern", 1, 130, "uncommon"), buy("iron_bar", 25, 22)],
    },
    {
        userName: "quietember",
        skills: { logging: 15, woodworking: 11 },
        spareGold: 520,
        orders: [sell("pine_log", 60, 7), sell("maple_log", 30, 16), sell("pine_planks", 20, 21), sell("maple_planks", 8, 46), sell("maple_log", 5, 42, "uncommon")],
    },
    {
        userName: "fernhollow",
        skills: { foraging: 19, tailoring: 10 },
        spareGold: 880,
        orders: [sell("jute", 50, 8), sell("hemp", 35, 17), sell("jute_cloth", 12, 24), sell("hemp_cloth", 6, 52), sell("hemp", 8, 40, "uncommon"), buy("jute", 40, 6)],
    },
    {
        userName: "ashgrove",
        skills: { hunting: 14, leatherworking: 12 },
        spareGold: 450,
        orders: [sell("rabbit_hide", 40, 9), sell("deer_hide", 20, 20), sell("rough_leather", 10, 26), sell("soft_leather", 6, 55), sell("soft_leather_gloves", 1, 160)],
    },
    {
        userName: "pebblecart",
        skills: { mining: 11, jewelcrafting: 13 },
        spareGold: 370,
        orders: [sell("quartz", 20, 14), sell("tanzanite", 8, 34), sell("quartz_ring", 1, 85), sell("tanzanite_ring", 1, 240), sell("quartz", 4, 38, "uncommon"), buy("tanzanite", 10, 26)],
    },
    {
        userName: "lune_stitch",
        skills: { tailoring: 17, foraging: 8 },
        spareGold: 960,
        orders: [sell("jute_cloth", 18, 22), sell("hemp_cloth", 10, 49), sell("jute_shirt", 1, 70), sell("hemp_gloves", 1, 150), sell("hemp_hat", 1, 390, "uncommon"), buy("hemp", 50, 14)],
    },
    {
        userName: "birchbarrow",
        skills: { woodworking: 16, logging: 12, tooling: 5 },
        spareGold: 700,
        orders: [sell("pine_planks", 25, 20), sell("maple_planks", 12, 44), sell("pine_log", 40, 8), sell("maple_log", 20, 17), buy("pine_log", 50, 5)],
    },
    {
        userName: "KestrelHide",
        skills: { leatherworking: 20, hunting: 10 },
        spareGold: 1150,
        orders: [sell("rough_leather", 15, 25), sell("soft_leather", 10, 53), sell("rough_leather_boots", 1, 75), sell("soft_leather_tunic", 1, 240), sell("soft_leather_hood", 1, 520, "uncommon"), buy("deer_hide", 30, 15), buy("rabbit_hide", 30, 7)],
    },
];

const isResource = (id: string) => Object.hasOwn(RESOURCES, id);
const isEquipment = (id: string) => Object.hasOwn(EQUIPMENT, id);
const tierOf = (id: string) => (isResource(id) ? RESOURCES[id as keyof typeof RESOURCES].tier : EQUIPMENT[id as keyof typeof EQUIPMENT].tier);
const emailFor = (userName: string) => `${userName.toLowerCase()}@${EMAIL_DOMAIN}`;

function toMarketOrder(order: Order): MarketOrder {
    return {
        orderType: order.side,
        resourceId: isResource(order.item) ? order.item : null,
        equipmentId: isEquipment(order.item) ? order.item : null,
        rarityId: order.rarity ?? "common",
        quantity: order.quantity,
        unitPrice: order.price,
    };
}

function xpWithinLevel(level: number): number {
    const floor = xpForLevel(level);
    const span = xpForLevel(level + 1) - floor;
    return floor + Math.floor(span * (0.1 + Math.random() * 0.7));
}

function validate(players: SeedPlayer[]) {
    const problems: string[] = [];
    const names = new Set<string>();
    for (const player of players) {
        if (names.has(player.userName.toLowerCase())) problems.push(`${player.userName}: duplicate username`);
        names.add(player.userName.toLowerCase());
        if (isInappropriateUserName(player.userName)) problems.push(`${player.userName}: blocked by the username filter`);
        for (const [category, level] of Object.entries(player.skills)) {
            if (!Object.hasOwn(CATEGORIES, category)) problems.push(`${player.userName}: unknown skill ${category}`);
            if (level < 1 || level > MAX_SEEDED_LEVEL) problems.push(`${player.userName}: ${category} level ${level} is outside 1-${MAX_SEEDED_LEVEL}`);
        }
        const sellItems = new Set<string>();
        for (const order of player.orders) {
            const label = `${player.userName}: ${order.side} ${order.item}`;
            if (!isResource(order.item) && !isEquipment(order.item)) { problems.push(`${label}: unknown item`); continue; }
            if (!Object.hasOwn(RARITIES, order.rarity ?? "common")) problems.push(`${label}: unknown rarity ${order.rarity}`);
            if (tierOf(order.item) > MAX_SEEDED_TIER) problems.push(`${label}: tier ${tierOf(order.item)} is above tier ${MAX_SEEDED_TIER}`);
            if (order.quantity < 1 || order.price < 1) problems.push(`${label}: quantity and price must be at least 1`);
            if (order.side === "sell") sellItems.add(`${order.item}:${order.rarity}`);
        }
        if (sellItems.size > 20) problems.push(`${player.userName}: too many different items for one inventory`);
    }
    return problems;
}

function goldNeeded(player: SeedPlayer): number {
    return player.orders.reduce((total, order) => {
        const fee = listingFee(order.price, order.quantity);
        return total + fee + (order.side === "buy" ? order.price * order.quantity : 0);
    }, player.spareGold);
}

async function crossingPrice(order: MarketOrder, conn: Connection): Promise<number | null> {
    const opposite = order.orderType === "buy" ? "sell" : "buy";
    const itemMatch = order.resourceId ? eq(marketListing.resourceId, order.resourceId) : eq(marketListing.equipmentId, order.equipmentId!);
    const [row] = await conn
        .select({ best: opposite === "sell" ? min(marketListing.unitPrice) : max(marketListing.unitPrice) })
        .from(marketListing)
        .where(and(itemMatch, eq(marketListing.rarityId, order.rarityId), eq(marketListing.orderType, opposite), eq(marketListing.status, "active")));
    const best = row?.best ?? null;
    if (best === null) return null;
    const crosses = order.orderType === "buy" ? order.unitPrice >= best : order.unitPrice <= best;
    return crosses ? best : null;
}

async function seedPlayer(player: SeedPlayer, dryRun: boolean): Promise<string> {
    const email = emailFor(player.userName);
    const existing = await db.select({ id: users.id }).from(users)
        .where(or(eq(users.userName, player.userName), eq(users.email, email)));
    if (existing.length > 0) return `${player.userName}: already exists, skipped`;

    const gold = goldNeeded(player);
    const sells = player.orders.filter((o) => o.side === "sell");
    const buys = player.orders.filter((o) => o.side === "buy");
    const skills = Object.entries(player.skills).map(([category, level]) => `${category} ${level}`).join(", ");
    if (dryRun) return `${player.userName}: would create (${skills}), ${gold} gold, ${sells.length} sells, ${buys.length} buys`;

    const passwordHash = await hashPassword(randomBytes(32).toString("base64url"));
    const skipped: string[] = [];

    await withTransaction(async (tx) => {
        const { id: userId } = await authRepo.insertUser({ userName: player.userName, email, passwordHash, profileString: randomProfileString() }, tx);
        await tx.update(users).set({ emailVerifiedAt: new Date() }).where(eq(users.id, userId));

        for (const [category, level] of Object.entries(player.skills)) {
            const progress = await progressService.addXp(userId, category, xpWithinLevel(level), tx);
            if (!progress || levelForXp(progress.xp) !== level) throw new Error(`${player.userName}: ${category} ended at the wrong level`);
        }

        await inventoryService.getOrCreateInventoryId(userId, tx);
        await inventoryService.addGold(userId, gold, { type: "opening-balance" }, tx);
        await inventoryService.addResources(userId, sells.filter((o) => isResource(o.item)).map((o) => ({ resourceId: o.item, rarityId: o.rarity ?? "common", amount: o.quantity })), tx);
        await inventoryService.addEquipment(userId, sells.filter((o) => isEquipment(o.item)).map((o) => ({ equipmentId: o.item, rarityId: o.rarity ?? "common", amount: o.quantity })), tx);

        for (const order of [...sells, ...buys]) {
            const marketOrder = toMarketOrder(order);
            const crossing = await crossingPrice(marketOrder, tx);
            if (crossing !== null) {
                skipped.push(`${order.side} ${order.item} @${order.price} (would trade with an existing order at ${crossing})`);
                continue;
            }
            const result = await marketService.createMarketListing(userId, marketOrder, tx);
            if (result.filled > 0) throw new Error(`${player.userName}: ${order.side} ${order.item} traded with an existing order`);
        }
    });

    const note = skipped.length > 0 ? `; skipped ${skipped.join("; ")}` : "";
    return `${player.userName}: created (${skills}), ${gold} gold, ${sells.length + buys.length - skipped.length} listings${note}`;
}

async function cleanup(dryRun: boolean) {
    const seeded = await db.select({ id: users.id, userName: users.userName }).from(users)
        .where(and(like(users.email, `%@${EMAIL_DOMAIN}`), isNull(users.bannedAt)));
    if (seeded.length === 0) return console.log("No seeded players found");
    console.log(`${dryRun ? "Would delete" : "Deleting"} ${seeded.length} seeded players: ${seeded.map((u) => u.userName).join(", ")}`);
    if (dryRun) return;
    await db.delete(users).where(inArray(users.id, seeded.map((u) => u.id)));
}

async function main() {
    const args = new Set(process.argv.slice(2));
    const dryRun = args.has("--dry-run");

    if (args.has("--delete")) return cleanup(dryRun);

    const problems = validate(PLAYERS);
    if (problems.length > 0) {
        console.error(`Seed data is invalid:\n${problems.join("\n")}`);
        process.exitCode = 1;
        return;
    }

    for (const player of PLAYERS) console.log(await seedPlayer(player, dryRun));
}

main()
    .catch((err) => {
        console.error(err);
        process.exitCode = 1;
    })
    .finally(() => pool.end());
