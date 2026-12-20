import { describe, expect, it } from "vitest";
import {
    getSlotPrice,
    INVENTORY_SPACE_STEP,
    LISTING_TAX,
    listingFee,
    LOTTERY_WINNER_SHARE,
    lotteryPrizePool,
    lotteryWinnerCount,
    SLOT_PRICE,
    unitSellPrice,
} from "../../src/gameData/economy.js";

const listings = [[1, 1], [15, 1], [7, 3], [100, 1], [25, 4], [999, 13], [123_456, 7]] as const;

describe("unitSellPrice", () => {
    it("raises the vendor price to the power of the tier", () => {
        expect(unitSellPrice(3, 1)).toBe(3);
        expect(unitSellPrice(3, 2)).toBe(9);
        expect(unitSellPrice(2, 5)).toBe(32);
    });
});

describe("listingFee", () => {
    it("uses a sensible tax rate", () => {
        expect(LISTING_TAX).toBeGreaterThan(0);
        expect(LISTING_TAX).toBeLessThanOrEqual(0.5);
    });

    it.each(listings)("charges the tax on the whole listing, rounded up to whole gold (%i x %i)", (price, quantity) => {
        const exact = price * quantity * LISTING_TAX;
        const fee = listingFee(price, quantity);
        expect(Number.isInteger(fee)).toBe(true);
        expect(fee).toBeGreaterThanOrEqual(exact);
        expect(fee).toBeLessThan(exact + 1);
    });

    it("charges at least 1 gold for any listing", () => {
        for (const [price, quantity] of listings) expect(listingFee(price, quantity)).toBeGreaterThanOrEqual(1);
    });

    it("charges more for a more valuable listing", () => {
        expect(listingFee(1000, 2)).toBeGreaterThan(listingFee(1000, 1));
        expect(listingFee(2000, 1)).toBeGreaterThan(listingFee(1000, 1));
    });

    it("charges nothing for an empty listing", () => {
        expect(listingFee(100, 0)).toBe(0);
    });
});

describe("lotteryPrizePool", () => {
    it("pays out ticket sales minus the house fee", () => {
        expect(lotteryPrizePool(10, 100, 0.1)).toBe(900);
    });

    it("rounds down so the pool never exceeds the gold taken in", () => {
        expect(lotteryPrizePool(3, 7, 0.15)).toBe(17);
    });

    it("is empty with no tickets", () => {
        expect(lotteryPrizePool(0, 100, 0.1)).toBe(0);
    });
});

describe("lotteryWinnerCount", () => {
    const holderCounts = Array.from({ length: 500 }, (_, i) => i + 1);

    it("uses a sensible winner share", () => {
        expect(LOTTERY_WINNER_SHARE).toBeGreaterThan(0);
        expect(LOTTERY_WINNER_SHARE).toBeLessThanOrEqual(1);
    });

    it("picks the winner share of ticket holders, rounded down", () => {
        for (const holders of holderCounts) {
            const share = holders * LOTTERY_WINNER_SHARE;
            if (share < 1) continue;
            expect(lotteryWinnerCount(holders)).toBeLessThanOrEqual(share);
            expect(lotteryWinnerCount(holders)).toBeGreaterThan(share - 1);
        }
    });

    it("always picks at least one winner", () => {
        for (const holders of [0, ...holderCounts]) expect(lotteryWinnerCount(holders)).toBeGreaterThanOrEqual(1);
    });

    it("never picks more winners than ticket holders", () => {
        for (const holders of holderCounts) expect(lotteryWinnerCount(holders)).toBeLessThanOrEqual(holders);
    });

    it("never picks fewer winners as more people join", () => {
        for (const holders of holderCounts.slice(1)) expect(lotteryWinnerCount(holders)).toBeGreaterThanOrEqual(lotteryWinnerCount(holders - 1));
    });
});

describe("getSlotPrice", () => {
    const { firstSlot, maxSlots, firstPrice, lastPrice, roundTo } = SLOT_PRICE;
    const pricedSlots = Array.from({ length: maxSlots - firstSlot + 1 }, (_, i) => firstSlot + i);

    it("is free below the first paid slot", () => {
        expect(getSlotPrice(0)).toBe(0);
        expect(getSlotPrice(firstSlot - 1)).toBe(0);
    });

    it("starts at the first price and ends at the last price", () => {
        expect(getSlotPrice(firstSlot)).toBe(firstPrice);
        expect(getSlotPrice(maxSlots)).toBe(lastPrice);
    });

    it("rounds every price", () => {
        for (const slot of pricedSlots) expect(getSlotPrice(slot) % roundTo).toBe(0);
    });

    it("never gets cheaper", () => {
        for (const slot of pricedSlots.slice(1)) expect(getSlotPrice(slot)).toBeGreaterThanOrEqual(getSlotPrice(slot - 1));
    });

    it("gets more expensive with every purchase step", () => {
        for (let slot = firstSlot + INVENTORY_SPACE_STEP; slot <= maxSlots; slot += INVENTORY_SPACE_STEP) {
            expect(getSlotPrice(slot)).toBeGreaterThan(getSlotPrice(slot - INVENTORY_SPACE_STEP));
        }
    });
});
