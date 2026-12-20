import { listingFee, type MarketOrder } from "@idlerpg/shared";
import { eq, sql } from "drizzle-orm";
import { afterEach, describe, expect, it } from "vitest";
import { db } from "../../../src/db/index.js";
import { marketListing } from "../../../src/db/schema.js";
import {
    cancelMarketListing,
    createMarketListing,
    fillListing,
    getUserListings,
} from "../../../src/modules/market/market.service.js";
import {
    escrowedGold,
    expectBalancesNeverNegative,
    expectLedgerMatchesInventories,
    expectMarketGoldConserved,
    goldOf,
    resourceInExistence,
    resourceOf,
} from "../support/economy.js";
import { createUser, createUsers } from "../support/factories.js";

const IRON = { resourceId: "iron", rarityId: "common" } as const;

const order = (orderType: "buy" | "sell", quantity: number, unitPrice: number): MarketOrder => ({
    orderType,
    resourceId: IRON.resourceId,
    equipmentId: null,
    rarityId: IRON.rarityId,
    quantity,
    unitPrice,
});

const onlyListingOf = async (userId: string) => {
    const listings = await getUserListings(userId);
    expect(listings).toHaveLength(1);
    return listings[0];
};

const rejectionCodes = (results: PromiseSettledResult<unknown>[]) =>
    results.flatMap((r) => (r.status === "rejected" ? [(r.reason as { code?: string }).code ?? String(r.reason)] : []));

afterEach(async () => {
    await expectLedgerMatchesInventories();
    await expectBalancesNeverNegative();
    await expectMarketGoldConserved();
});

describe("selling on the market", () => {
    it("moves gold to the seller and items to the buyer", async () => {
        const seller = await createUser({ gold: 1_000, resources: [{ ...IRON, amount: 10 }] });
        const buyer = await createUser({ gold: 1_000 });

        await createMarketListing(seller.id, order("sell", 10, 20));
        const listing = await onlyListingOf(seller.id);
        const result = await fillListing(buyer.id, listing.id, 4);

        expect(result).toMatchObject({ filled: 4, total: 80, remainingQuantity: 6 });
        expect(await goldOf(buyer.id)).toBe(1_000 - 80);
        expect(await goldOf(seller.id)).toBe(1_000 - listingFee(20, 10) + 80);
        expect(await resourceOf(buyer.id, IRON.resourceId, IRON.rarityId)).toBe(4);
        expect(await resourceOf(seller.id, IRON.resourceId, IRON.rarityId)).toBe(0);
        expect(await resourceInExistence(IRON.resourceId, IRON.rarityId)).toBe(10);
    });

    it("refuses to sell to the seller themself", async () => {
        const seller = await createUser({ gold: 1_000, resources: [{ ...IRON, amount: 5 }] });
        await createMarketListing(seller.id, order("sell", 5, 10));
        const listing = await onlyListingOf(seller.id);

        await expect(fillListing(seller.id, listing.id, 1)).rejects.toMatchObject({ code: "cannot_fill_own_listing" });
    });

    it("refuses a buyer who cannot afford the items", async () => {
        const seller = await createUser({ gold: 1_000, resources: [{ ...IRON, amount: 5 }] });
        const buyer = await createUser({ gold: 15 });
        await createMarketListing(seller.id, order("sell", 5, 10));
        const listing = await onlyListingOf(seller.id);

        await expect(fillListing(buyer.id, listing.id, 2)).rejects.toMatchObject({ code: "not_enough_gold" });
        expect(await goldOf(buyer.id)).toBe(15);
        expect(await resourceOf(buyer.id, IRON.resourceId, IRON.rarityId)).toBe(0);
    });

    it("refuses to sell from an expired listing", async () => {
        const seller = await createUser({ gold: 1_000, resources: [{ ...IRON, amount: 5 }] });
        const buyer = await createUser({ gold: 1_000 });
        await createMarketListing(seller.id, order("sell", 5, 10));
        const listing = await onlyListingOf(seller.id);
        await db
            .update(marketListing)
            .set({ listedAt: sql`now() - interval '2 days'`, expiresAt: sql`now() - interval '1 minute'` })
            .where(eq(marketListing.id, listing.id));

        await expect(fillListing(buyer.id, listing.id, 1)).rejects.toMatchObject({ code: "listing_not_active" });
        expect(await goldOf(buyer.id)).toBe(1_000);
    });
});

describe("buyers racing for the same listing", () => {
    it("never sells more than the listing holds", async () => {
        const seller = await createUser({ gold: 1_000, resources: [{ ...IRON, amount: 10 }] });
        const buyers = await createUsers(8, { gold: 1_000 });
        await createMarketListing(seller.id, order("sell", 10, 10));
        const listing = await onlyListingOf(seller.id);

        const results = await Promise.allSettled(buyers.map((b) => fillListing(b.id, listing.id, 3)));

        expect(results.filter((r) => r.status === "fulfilled")).toHaveLength(3);
        expect(new Set(rejectionCodes(results))).toEqual(new Set(["listing_does_not_have_enough_items"]));

        const bought = await Promise.all(buyers.map((b) => resourceOf(b.id, IRON.resourceId, IRON.rarityId)));
        expect(bought.reduce((a, b) => a + b, 0)).toBe(9);
        expect(await goldOf(seller.id)).toBe(1_000 - listingFee(10, 10) + 90);
        expect((await onlyListingOf(seller.id)).quantity).toBe(1);
        expect(await resourceInExistence(IRON.resourceId, IRON.rarityId)).toBe(10);
    });

    it("lets every buyer through when there is enough for all", async () => {
        const seller = await createUser({ gold: 1_000, resources: [{ ...IRON, amount: 10 }] });
        const buyers = await createUsers(10, { gold: 100 });
        await createMarketListing(seller.id, order("sell", 10, 10));
        const listing = await onlyListingOf(seller.id);

        const results = await Promise.allSettled(buyers.map((b) => fillListing(b.id, listing.id, 1)));

        expect(rejectionCodes(results)).toEqual([]);
        expect(await getUserListings(seller.id)).toEqual([]);
        const [row] = await db.select({ status: marketListing.status }).from(marketListing).where(eq(marketListing.id, listing.id));
        expect(row.status).toBe("filled");
        expect(await goldOf(seller.id)).toBe(1_000 - listingFee(10, 10) + 100);
    });
});

describe("buy orders", () => {
    it("holds the gold in escrow and refunds it on cancel", async () => {
        const buyer = await createUser({ gold: 1_000 });

        await createMarketListing(buyer.id, order("buy", 5, 100));
        expect(await goldOf(buyer.id)).toBe(1_000 - listingFee(100, 5) - 500);
        expect(await escrowedGold()).toBe(500);

        await cancelMarketListing(buyer.id, (await onlyListingOf(buyer.id)).id);
        expect(await goldOf(buyer.id)).toBe(1_000 - listingFee(100, 5));
        expect(await escrowedGold()).toBe(0);
    });

    it("pays a seller who fills the order from escrow", async () => {
        const buyer = await createUser({ gold: 1_000 });
        const seller = await createUser({ resources: [{ ...IRON, amount: 3 }] });
        await createMarketListing(buyer.id, order("buy", 5, 100));
        const listing = await onlyListingOf(buyer.id);

        await fillListing(seller.id, listing.id, 3);

        expect(await goldOf(seller.id)).toBe(300);
        expect(await resourceOf(buyer.id, IRON.resourceId, IRON.rarityId)).toBe(3);
        expect(await escrowedGold()).toBe(200);
    });

    it("refunds only the unfilled part when a partly filled order is cancelled", async () => {
        const buyer = await createUser({ gold: 1_000 });
        const seller = await createUser({ resources: [{ ...IRON, amount: 2 }] });
        await createMarketListing(buyer.id, order("buy", 5, 100));
        const listing = await onlyListingOf(buyer.id);
        await fillListing(seller.id, listing.id, 2);

        await cancelMarketListing(buyer.id, listing.id);

        expect(await goldOf(buyer.id)).toBe(1_000 - listingFee(100, 5) - 200);
        expect(await resourceOf(buyer.id, IRON.resourceId, IRON.rarityId)).toBe(2);
        expect(await escrowedGold()).toBe(0);
    });

    it("refuses an order the buyer cannot afford", async () => {
        const buyer = await createUser({ gold: 100 });

        await expect(createMarketListing(buyer.id, order("buy", 5, 100))).rejects.toMatchObject({ code: "not_enough_gold" });
        expect(await goldOf(buyer.id)).toBe(100);
        expect(await getUserListings(buyer.id)).toEqual([]);
    });
});

describe("cancelling a sell order", () => {
    it("gives the unsold items back", async () => {
        const seller = await createUser({ gold: 1_000, resources: [{ ...IRON, amount: 10 }] });
        const buyer = await createUser({ gold: 1_000 });
        await createMarketListing(seller.id, order("sell", 10, 10));
        const listing = await onlyListingOf(seller.id);
        await fillListing(buyer.id, listing.id, 4);

        await cancelMarketListing(seller.id, listing.id);

        expect(await resourceOf(seller.id, IRON.resourceId, IRON.rarityId)).toBe(6);
        expect(await resourceInExistence(IRON.resourceId, IRON.rarityId)).toBe(10);
    });

    it("only lets the owner cancel", async () => {
        const seller = await createUser({ gold: 1_000, resources: [{ ...IRON, amount: 5 }] });
        const stranger = await createUser();
        await createMarketListing(seller.id, order("sell", 5, 10));
        const listing = await onlyListingOf(seller.id);

        await expect(cancelMarketListing(stranger.id, listing.id)).rejects.toMatchObject({ code: "listing_not_found" });
        expect((await onlyListingOf(seller.id)).quantity).toBe(5);
    });
});

describe("matching new orders", () => {
    it("fills a new buy order from existing sell listings at the seller's price", async () => {
        const seller = await createUser({ gold: 1_000, resources: [{ ...IRON, amount: 5 }] });
        const buyer = await createUser({ gold: 1_000 });
        await createMarketListing(seller.id, order("sell", 5, 10));

        const result = await createMarketListing(buyer.id, order("buy", 3, 12));

        expect(result).toEqual({ filled: 3, listed: 0 });
        expect(await resourceOf(buyer.id, IRON.resourceId, IRON.rarityId)).toBe(3);
        expect(await goldOf(buyer.id)).toBe(1_000 - listingFee(12, 3) - 30);
        expect(await getUserListings(buyer.id)).toEqual([]);
    });

    it("lists whatever could not be matched", async () => {
        const seller = await createUser({ gold: 1_000, resources: [{ ...IRON, amount: 2 }] });
        const buyer = await createUser({ gold: 1_000 });
        await createMarketListing(seller.id, order("sell", 2, 10));

        const result = await createMarketListing(buyer.id, order("buy", 5, 12));

        expect(result).toEqual({ filled: 2, listed: 3 });
        expect((await onlyListingOf(buyer.id)).quantity).toBe(3);
        expect(await escrowedGold()).toBe(3 * 12);
    });
});
