import type { ItemFilters, PlayerTrade } from "@idlerpg/shared";
import { describe, expect, it } from "vitest";
import { db } from "../../../src/db/index.js";
import { trades } from "../../../src/db/schema.js";
import { MARKET } from "../../../src/constants.js";
import { deleteUser } from "../../../src/modules/auth/auth.repository.js";
import { createMarketListing, fillListing, getPlayerTrades, getUserListings } from "../../../src/modules/market/market.service.js";
import { createUser, createUsers } from "../support/factories.js";

const PAGE_SIZE = MARKET.PLAYER_TRADES_PAGE_SIZE;

type TradeRow = typeof trades.$inferInsert;

const tradeRow = (sellerId: string, buyerId: string, overrides: Partial<TradeRow> = {}): TradeRow => ({
    sellerId,
    buyerId,
    resourceId: "iron",
    rarityId: "common",
    quantity: 1,
    unitPrice: 10,
    ...overrides,
});

const allPagesOf = async (userId: string, filters: Partial<ItemFilters> = {}) => {
    const pages: PlayerTrade[][] = [];
    let cursor: string | undefined;
    do {
        const page = await getPlayerTrades(userId, { ...filters, cursor });
        pages.push(page.trades);
        cursor = page.nextCursor ?? undefined;
    } while (cursor);
    return pages;
};

describe("player trade history", () => {
    it("shows a filled order to both players from their own side", async () => {
        const seller = await createUser({ gold: 1_000, resources: [{ resourceId: "iron", rarityId: "common", amount: 5 }] });
        const buyer = await createUser({ gold: 1_000 });
        await createMarketListing(seller.id, { orderType: "sell", resourceId: "iron", equipmentId: null, rarityId: "common", quantity: 5, unitPrice: 20 });
        const [listing] = await getUserListings(seller.id);
        await fillListing(buyer.id, listing.id, 3);

        const [sold] = (await getPlayerTrades(seller.id, {})).trades;
        const [bought] = (await getPlayerTrades(buyer.id, {})).trades;

        const shared = { item: { type: "resource", id: "iron", name: "Iron" }, rarity: { id: "common" }, quantity: 3, unitPrice: 20, wasPrivate: false };
        expect(sold).toMatchObject({ ...shared, side: "sell", otherPlayerName: buyer.userName });
        expect(bought).toMatchObject({ ...shared, side: "buy", otherPlayerName: seller.userName });
    });

    it("hides trades between other players", async () => {
        const [seller, buyer, outsider] = await createUsers(3);
        await db.insert(trades).values(tradeRow(seller.id, buyer.id));

        expect(await getPlayerTrades(outsider.id, {})).toEqual({ trades: [], nextCursor: null });
    });

    it("searches item names in any case, across resources and equipment", async () => {
        const [seller, buyer] = await createUsers(2);
        await db.insert(trades).values([
            tradeRow(seller.id, buyer.id),
            tradeRow(seller.id, buyer.id, { resourceId: null, equipmentId: "iron_pickaxe" }),
            tradeRow(seller.id, buyer.id, { resourceId: "ruby" }),
        ]);

        const namesFor = async (search: string) => (await getPlayerTrades(seller.id, { search })).trades.map((t) => t.item.name).sort();

        expect(await namesFor("IRON")).toEqual(["Iron", "Iron Pickaxe"]);
        expect(await namesFor("ruby")).toEqual(["Ruby"]);
        expect(await namesFor("%")).toEqual([]);
    });

    it("filters by item kind and skill, on their own and with a search", async () => {
        const [seller, buyer] = await createUsers(2);
        await db.insert(trades).values([
            tradeRow(seller.id, buyer.id),
            tradeRow(seller.id, buyer.id, { resourceId: "iron_bar" }),
            tradeRow(seller.id, buyer.id, { resourceId: null, equipmentId: "iron_pickaxe" }),
            tradeRow(seller.id, buyer.id, { resourceId: null, equipmentId: "ruby_ring" }),
        ]);

        const idsFor = async (filters: Partial<ItemFilters>) => (await getPlayerTrades(seller.id, filters)).trades.map((t) => t.item.id).sort();

        expect(await idsFor({ kinds: ["tool", "jewelry"] })).toEqual(["iron_pickaxe", "ruby_ring"]);
        expect(await idsFor({ skills: ["smithing"] })).toEqual(["iron_bar", "ruby_ring"]);
        expect(await idsFor({ search: "iron", kinds: ["material"], skills: ["mining"] })).toEqual(["iron"]);
        expect(await idsFor({ search: "ruby", kinds: ["tool"] })).toEqual([]);
    });

    it("finds and pages through filtered trades older than the first unfiltered page", async () => {
        const [seller, buyer] = await createUsers(2);
        const recent = new Date("2026-01-02T00:00:00Z");
        const older = new Date("2026-01-01T00:00:00Z");
        await db.insert(trades).values([
            ...Array.from({ length: PAGE_SIZE + 5 }, () => tradeRow(seller.id, buyer.id, { tradedAt: recent })),
            ...Array.from({ length: PAGE_SIZE + 5 }, () => tradeRow(seller.id, buyer.id, { resourceId: null, equipmentId: "iron_pickaxe", tradedAt: older })),
        ]);

        const pages = await allPagesOf(seller.id, { kinds: ["tool"] });
        const seen = pages.flat();

        expect(pages.map((page) => page.length)).toEqual([PAGE_SIZE, 5]);
        expect(new Set(seen.map((t) => t.id)).size).toBe(PAGE_SIZE + 5);
        expect(seen.every((t) => t.item.id === "iron_pickaxe")).toBe(true);
    });

    it("pages newest first without skipping or repeating trades made at the same moment", async () => {
        const [seller, buyer] = await createUsers(2);
        const sameMoment = new Date("2026-01-02T00:00:00Z");
        const earlier = new Date("2026-01-01T00:00:00Z");
        await db.insert(trades).values([
            ...Array.from({ length: PAGE_SIZE + 5 }, () => tradeRow(seller.id, buyer.id, { tradedAt: sameMoment })),
            ...Array.from({ length: PAGE_SIZE }, () => tradeRow(buyer.id, seller.id, { tradedAt: earlier })),
        ]);

        const pages = await allPagesOf(seller.id);
        const seen = pages.flat();

        expect(pages.map((page) => page.length)).toEqual([PAGE_SIZE, PAGE_SIZE, 5]);
        expect(new Set(seen.map((t) => t.id)).size).toBe(PAGE_SIZE * 2 + 5);
        expect(seen.map((t) => t.tradedAt.getTime())).toEqual(seen.map((t) => t.tradedAt.getTime()).sort((a, b) => b - a));
    });

    it("offers no next page when the last page is exactly full", async () => {
        const [seller, buyer] = await createUsers(2);
        await db.insert(trades).values(Array.from({ length: PAGE_SIZE }, () => tradeRow(seller.id, buyer.id)));

        const page = await getPlayerTrades(seller.id, {});

        expect(page.trades).toHaveLength(PAGE_SIZE);
        expect(page.nextCursor).toBeNull();
    });

    it("keeps a trade when the other player deletes their account", async () => {
        const [seller, buyer] = await createUsers(2);
        await db.insert(trades).values(tradeRow(seller.id, buyer.id));
        await deleteUser(buyer.id);

        const { trades: history } = await getPlayerTrades(seller.id, {});

        expect(history).toHaveLength(1);
        expect(history[0]).toMatchObject({ side: "sell", otherPlayerName: null });
    });
});
