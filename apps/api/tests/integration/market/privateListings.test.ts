import { listingFee, type MarketOrder } from "@idlerpg/shared";
import { eq, sql } from "drizzle-orm";
import { afterEach, describe, expect, it } from "vitest";
import { db } from "../../../src/db/index.js";
import { marketListing } from "../../../src/db/schema.js";
import { deleteUser } from "../../../src/modules/auth/auth.repository.js";
import {
    cancelMarketListing,
    createMarketListing,
    fillListing,
    getMarketSummary,
    getOffersForUser,
    getOrderBook,
    getRecentTrades,
    getUserListings,
    settleExpiredListings,
} from "../../../src/modules/market/market.service.js";
import {
    escrowedGold,
    expectBalancesNeverNegative,
    expectLedgerMatchesInventories,
    expectMarketGoldConserved,
    goldOf,
    resourceOf,
} from "../support/economy.js";
import { createUser } from "../support/factories.js";

const IRON = { resourceId: "iron", rarityId: "common" } as const;

const order = (orderType: "buy" | "sell", quantity: number, unitPrice: number, targetUsername: string | null = null): MarketOrder => ({
    orderType,
    resourceId: IRON.resourceId,
    equipmentId: null,
    rarityId: IRON.rarityId,
    quantity,
    unitPrice,
    targetUsername,
});

const onlyListingOf = async (userId: string) => {
    const listings = await getUserListings(userId);
    expect(listings).toHaveLength(1);
    return listings[0];
};

const ironSummary = async () =>
    (await getMarketSummary()).find((s) => s.item.id === IRON.resourceId && s.rarity.id === IRON.rarityId);

afterEach(async () => {
    await expectLedgerMatchesInventories();
    await expectBalancesNeverNegative();
    await expectMarketGoldConserved();
});

describe("creating a private listing", () => {
    it("stores the target, finding them by username in any case", async () => {
        const seller = await createUser({ gold: 1_000, resources: [{ ...IRON, amount: 5 }] });
        const target = await createUser();

        const result = await createMarketListing(seller.id, order("sell", 5, 10, target.userName.toUpperCase()));

        expect(result).toEqual({ filled: 0, listed: 5 });
        expect(await onlyListingOf(seller.id)).toMatchObject({ targetUserId: target.id, targetUserName: target.userName });
        expect(await resourceOf(seller.id, IRON.resourceId, IRON.rarityId)).toBe(0);
    });

    it("rejects an unknown username without charging anything", async () => {
        const seller = await createUser({ gold: 1_000, resources: [{ ...IRON, amount: 5 }] });

        await expect(createMarketListing(seller.id, order("sell", 5, 10, "nobody_has_this_name"))).rejects.toMatchObject({ code: "target_user_not_found" });
        expect(await goldOf(seller.id)).toBe(1_000);
        expect(await getUserListings(seller.id)).toEqual([]);
    });

    it("rejects targeting yourself", async () => {
        const seller = await createUser({ gold: 1_000, resources: [{ ...IRON, amount: 5 }] });

        await expect(createMarketListing(seller.id, order("sell", 5, 10, seller.userName))).rejects.toMatchObject({ code: "cannot_target_self" });
        expect(await goldOf(seller.id)).toBe(1_000);
    });

    it("does not fill instantly against public orders", async () => {
        const buyer = await createUser({ gold: 1_000 });
        const seller = await createUser({ gold: 1_000, resources: [{ ...IRON, amount: 5 }] });
        const target = await createUser();
        await createMarketListing(buyer.id, order("buy", 5, 20));

        const result = await createMarketListing(seller.id, order("sell", 5, 10, target.userName));

        expect(result).toEqual({ filled: 0, listed: 5 });
        expect((await onlyListingOf(buyer.id)).quantity).toBe(5);
    });

    it("is never matched by a new public order", async () => {
        const seller = await createUser({ gold: 1_000, resources: [{ ...IRON, amount: 5 }] });
        const target = await createUser();
        const buyer = await createUser({ gold: 1_000 });
        await createMarketListing(seller.id, order("sell", 5, 10, target.userName));

        const result = await createMarketListing(buyer.id, order("buy", 5, 20));

        expect(result).toEqual({ filled: 0, listed: 5 });
        expect((await onlyListingOf(seller.id)).quantity).toBe(5);
    });
});

describe("who can see a private listing", () => {
    it("shows it to the target and creator but hides it from everyone else and from the summary", async () => {
        const seller = await createUser({ gold: 1_000, resources: [{ ...IRON, amount: 5 }] });
        const target = await createUser();
        const stranger = await createUser();
        await createMarketListing(seller.id, order("sell", 5, 10, target.userName));

        expect(await getOrderBook(target.id, IRON)).toHaveLength(1);
        expect(await getOrderBook(seller.id, IRON)).toHaveLength(1);
        expect(await getOrderBook(stranger.id, IRON)).toEqual([]);
        expect(await ironSummary()).toBeUndefined();
        expect(await getOffersForUser(target.id)).toHaveLength(1);
        expect(await getOffersForUser(stranger.id)).toEqual([]);
    });
});

describe("filling a private listing", () => {
    it("lets the target fill a sell offer in part", async () => {
        const seller = await createUser({ gold: 1_000, resources: [{ ...IRON, amount: 5 }] });
        const target = await createUser({ gold: 1_000 });
        await createMarketListing(seller.id, order("sell", 5, 10, target.userName));
        const listing = await onlyListingOf(seller.id);

        const result = await fillListing(target.id, listing.id, 2);

        expect(result).toMatchObject({ filled: 2, total: 20, remainingQuantity: 3 });
        expect(await resourceOf(target.id, IRON.resourceId, IRON.rarityId)).toBe(2);
        expect(await goldOf(seller.id)).toBe(1_000 - listingFee(10, 5) + 20);
    });

    it("lets the target sell into a private buy order", async () => {
        const buyer = await createUser({ gold: 1_000 });
        const target = await createUser({ resources: [{ ...IRON, amount: 3 }] });
        await createMarketListing(buyer.id, order("buy", 3, 15, target.userName));
        const listing = await onlyListingOf(buyer.id);

        await fillListing(target.id, listing.id, 3);

        expect(await goldOf(target.id)).toBe(45);
        expect(await resourceOf(buyer.id, IRON.resourceId, IRON.rarityId)).toBe(3);
        expect(await escrowedGold()).toBe(0);
    });

    it("refuses anyone but the target as if the listing did not exist", async () => {
        const seller = await createUser({ gold: 1_000, resources: [{ ...IRON, amount: 5 }] });
        const target = await createUser();
        const stranger = await createUser({ gold: 1_000 });
        await createMarketListing(seller.id, order("sell", 5, 10, target.userName));
        const listing = await onlyListingOf(seller.id);

        await expect(fillListing(stranger.id, listing.id, 1)).rejects.toMatchObject({ code: "listing_not_found" });
        expect(await goldOf(stranger.id)).toBe(1_000);
        expect((await onlyListingOf(seller.id)).quantity).toBe(5);
    });
});

describe("ending a private listing", () => {
    it("returns escrowed gold when cancelled", async () => {
        const buyer = await createUser({ gold: 1_000 });
        const target = await createUser();
        await createMarketListing(buyer.id, order("buy", 4, 10, target.userName));
        const listing = await onlyListingOf(buyer.id);

        await cancelMarketListing(buyer.id, listing.id);

        expect(await goldOf(buyer.id)).toBe(1_000 - listingFee(10, 4));
        expect(await escrowedGold()).toBe(0);
    });

    it("returns items when it expires", async () => {
        const seller = await createUser({ gold: 1_000, resources: [{ ...IRON, amount: 5 }] });
        const target = await createUser();
        await createMarketListing(seller.id, order("sell", 5, 10, target.userName));
        const listing = await onlyListingOf(seller.id);
        await db
            .update(marketListing)
            .set({ listedAt: sql`now() - interval '8 days'`, expiresAt: sql`now() - interval '1 minute'` })
            .where(eq(marketListing.id, listing.id));

        await settleExpiredListings();

        expect(await resourceOf(seller.id, IRON.resourceId, IRON.rarityId)).toBe(5);
        expect(await getOffersForUser(target.id)).toEqual([]);
    });

    it("becomes a public listing when the target deletes their account", async () => {
        const seller = await createUser({ gold: 1_000, resources: [{ ...IRON, amount: 5 }] });
        const target = await createUser();
        const stranger = await createUser({ gold: 1_000 });
        await createMarketListing(seller.id, order("sell", 5, 10, target.userName));
        const listing = await onlyListingOf(seller.id);

        await deleteUser(target.id);

        expect(await onlyListingOf(seller.id)).toMatchObject({ targetUserId: null, targetUserName: null });
        expect(await getOrderBook(stranger.id, IRON)).toHaveLength(1);
        expect((await ironSummary())?.sell?.quantity).toBe(5);
        await fillListing(stranger.id, listing.id, 1);
        expect(await resourceOf(stranger.id, IRON.resourceId, IRON.rarityId)).toBe(1);
    });
});

describe("recording whether a trade was private", () => {
    it("marks trades on a private listing as private", async () => {
        const seller = await createUser({ gold: 1_000, resources: [{ ...IRON, amount: 5 }] });
        const target = await createUser({ gold: 1_000 });
        await createMarketListing(seller.id, order("sell", 5, 10, target.userName));
        const listing = await onlyListingOf(seller.id);

        await fillListing(target.id, listing.id, 2);

        const [trade] = await getRecentTrades(IRON);
        expect(trade).toMatchObject({ listingId: listing.id, quantity: 2, wasPrivate: true });
    });

    it("marks trades on a public listing as not private", async () => {
        const seller = await createUser({ gold: 1_000, resources: [{ ...IRON, amount: 5 }] });
        const buyer = await createUser({ gold: 1_000 });
        await createMarketListing(seller.id, order("sell", 5, 10));
        const listing = await onlyListingOf(seller.id);

        await fillListing(buyer.id, listing.id, 1);

        const [trade] = await getRecentTrades(IRON);
        expect(trade.wasPrivate).toBe(false);
    });

    it("marks trades as not private once the target's account is deleted", async () => {
        const seller = await createUser({ gold: 1_000, resources: [{ ...IRON, amount: 5 }] });
        const target = await createUser();
        const stranger = await createUser({ gold: 1_000 });
        await createMarketListing(seller.id, order("sell", 5, 10, target.userName));
        const listing = await onlyListingOf(seller.id);
        await deleteUser(target.id);

        await fillListing(stranger.id, listing.id, 1);

        const [trade] = await getRecentTrades(IRON);
        expect(trade.wasPrivate).toBe(false);
    });
});
