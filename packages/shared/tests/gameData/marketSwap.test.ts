import { describe, expect, it } from "vitest";
import { routeSwap, SWAP_FEE, SWAP_MAX_ORDERS, swapAmountRange, swapFee, type SwapFill, type SwapOrder } from "../../src/gameData/marketSwap.js";
import { randomInt, seededRandom } from "../helpers/random.js";

const order = (id: string, unitPrice: number, quantity: number): SwapOrder => ({ id, unitPrice, quantity });
const units = (fills: SwapFill[]) => fills.reduce((total, f) => total + f.units, 0);
const gold = (fills: SwapFill[]) => fills.reduce((total, f) => total + f.units * f.unitPrice, 0);

const randomBook = (random: () => number, prefix: string) =>
    Array.from({ length: randomInt(random, 0, 6) }, (_, i) => order(`${prefix}${i}`, randomInt(random, 1, 40), randomInt(random, 1, 8)));

describe("swapFee", () => {
    const amounts = [1, 7, 99, 100, 101, 1234, 987_654];

    it("uses a sensible fee rate", () => {
        expect(SWAP_FEE).toBeGreaterThan(0);
        expect(SWAP_FEE).toBeLessThan(0.5);
    });

    it.each(amounts)("takes the fee rate rounded up to whole gold (%i gold)", (gold) => {
        const fee = swapFee(gold);
        expect(Number.isInteger(fee)).toBe(true);
        expect(fee).toBeGreaterThanOrEqual(gold * SWAP_FEE);
        expect(fee).toBeLessThan(gold * SWAP_FEE + 1);
    });

    it("charges at least 1 gold on any swap", () => {
        for (const gold of amounts) expect(swapFee(gold)).toBeGreaterThanOrEqual(1);
    });

    it("charges nothing on nothing", () => {
        expect(swapFee(0)).toBe(0);
    });
});

describe("routeSwap", () => {
    it("sells into the highest bids first", () => {
        const route = routeSwap({ bids: [order("low", 5, 10), order("high", 8, 10)], asks: [order("a", 1, 1000)], amount: 12 });

        expect(route.ok && route.sellFills).toEqual([
            { listingId: "high", units: 10, unitPrice: 8 },
            { listingId: "low", units: 2, unitPrice: 5 },
        ]);
    });

    it("buys from the cheapest asks first and keeps the change", () => {
        const route = routeSwap({ bids: [order("b", 200, 1)], asks: [order("dear", 10, 5), order("cheap", 3, 5)], amount: 1 });
        const fee = swapFee(200);

        expect(route).toEqual({
            ok: true,
            sellFills: [{ listingId: "b", units: 1, unitPrice: 200 }],
            buyFills: [
                { listingId: "cheap", units: 5, unitPrice: 3 },
                { listingId: "dear", units: 5, unitPrice: 10 },
            ],
            gross: 200,
            fee,
            output: 10,
            goldLeft: 200 - fee - 65,
        });
    });

    it("fails when bids cannot absorb the whole amount", () => {
        expect(routeSwap({ bids: [order("b", 10, 3)], asks: [order("a", 1, 10)], amount: 4 })).toEqual({ ok: false, reason: "not_enough_buyers" });
        expect(routeSwap({ bids: [], asks: [order("a", 1, 10)], amount: 1 })).toEqual({ ok: false, reason: "not_enough_buyers" });
    });

    it("fails when the proceeds cannot buy a single unit", () => {
        expect(routeSwap({ bids: [order("b", 10, 1)], asks: [order("a", 50, 10)], amount: 1 })).toEqual({ ok: false, reason: "not_enough_sellers" });
        expect(routeSwap({ bids: [order("b", 10, 1)], asks: [], amount: 1 })).toEqual({ ok: false, reason: "not_enough_sellers" });
    });

    it("pays the fee before buying", () => {
        expect(routeSwap({ bids: [order("b", 100, 1)], asks: [order("a", 100, 1)], amount: 1 })).toEqual({ ok: false, reason: "not_enough_sellers" });
    });

    it(`only uses the best ${SWAP_MAX_ORDERS} orders on each side`, () => {
        const bids = Array.from({ length: SWAP_MAX_ORDERS + 1 }, (_, i) => order(`b${i}`, i + 1, 1));
        const asks = [order("a", 1, 1_000_000)];

        expect(routeSwap({ bids, asks, amount: SWAP_MAX_ORDERS + 1 })).toEqual({ ok: false, reason: "not_enough_buyers" });

        const route = routeSwap({ bids, asks, amount: SWAP_MAX_ORDERS });
        expect(route.ok && route.sellFills.map((f) => f.listingId)).not.toContain("b0");
    });

    it("does not modify the order lists it is given", () => {
        const bids = [order("b1", 5, 2), order("b2", 9, 2)];
        const asks = [order("a1", 4, 3), order("a2", 2, 3)];
        const before = structuredClone({ bids, asks });

        routeSwap({ bids, asks, amount: 3 });

        expect({ bids, asks }).toEqual(before);
    });

    it("never creates or loses gold on random order books", () => {
        const random = seededRandom(1);
        let successful = 0;

        for (let run = 0; run < 2000; run++) {
            const bids = randomBook(random, "b");
            const asks = randomBook(random, "a");
            const amount = randomInt(random, 1, 20);
            const route = routeSwap({ bids, asks, amount });
            if (!route.ok) continue;
            successful++;

            const spent = gold(route.buyFills);
            expect(units(route.sellFills)).toBe(amount);
            expect(route.gross).toBe(gold(route.sellFills));
            expect(route.fee).toBe(swapFee(route.gross));
            expect(route.output).toBe(units(route.buyFills));
            expect(route.goldLeft).toBe(route.gross - route.fee - spent);
            expect(route.goldLeft).toBeGreaterThanOrEqual(0);

            const ordersById = new Map([...bids, ...asks].map((o) => [o.id, o]));
            for (const f of [...route.sellFills, ...route.buyFills]) {
                const source = ordersById.get(f.listingId)!;
                expect(f.units).toBeGreaterThan(0);
                expect(f.units).toBeLessThanOrEqual(source.quantity);
                expect(f.unitPrice).toBe(source.unitPrice);
            }

            const boughtById = new Map(route.buyFills.map((f) => [f.listingId, f.units]));
            const affordableLeft = asks.filter((a) => a.quantity > (boughtById.get(a.id) ?? 0) && a.unitPrice <= route.goldLeft);
            expect(affordableLeft).toEqual([]);
        }

        expect(successful).toBeGreaterThan(200);
    });
});

describe("swapAmountRange", () => {
    it("returns null when nothing can be sold", () => {
        expect(swapAmountRange({ bids: [order("b", 10, 5)], asks: [order("a", 1, 5)], owned: 0 })).toBeNull();
        expect(swapAmountRange({ bids: [], asks: [order("a", 1, 5)], owned: 10 })).toBeNull();
    });

    it("returns null when no amount buys anything", () => {
        expect(swapAmountRange({ bids: [order("b", 10, 5)], asks: [order("a", 1000, 5)], owned: 5 })).toBeNull();
        expect(swapAmountRange({ bids: [order("b", 10, 5)], asks: [], owned: 5 })).toBeNull();
    });

    it("finds the smallest amount that buys something and the smallest that buys the most", () => {
        const bids = [order("b", 10, 20)];
        const asks = [order("a", 25, 2)];
        const outputOf = (amount: number) => {
            const route = routeSwap({ bids, asks, amount });
            return route.ok ? route.output : 0;
        };
        const range = swapAmountRange({ bids, asks, owned: 20 })!;

        expect(outputOf(range.min)).toBeGreaterThan(0);
        expect(outputOf(range.min - 1)).toBe(0);
        expect(outputOf(range.max)).toBe(2);
        expect(outputOf(range.max - 1)).toBeLessThan(2);
    });

    it("matches a brute-force scan on random order books", () => {
        const random = seededRandom(2);
        let checked = 0;

        for (let run = 0; run < 1000; run++) {
            const bids = randomBook(random, "b");
            const asks = randomBook(random, "a");
            const owned = randomInt(random, 0, 25);
            const range = swapAmountRange({ bids, asks, owned });

            const sellable = Math.min(owned, bids.reduce((total, b) => total + b.quantity, 0));
            const outputs = Array.from({ length: sellable }, (_, i) => {
                const route = routeSwap({ bids, asks, amount: i + 1 });
                return route.ok ? route.output : 0;
            });
            const most = Math.max(0, ...outputs);

            if (most === 0) {
                expect(range).toBeNull();
                continue;
            }
            checked++;
            expect(range).toEqual({ min: outputs.findIndex((o) => o > 0) + 1, max: outputs.indexOf(most) + 1 });
        }

        expect(checked).toBeGreaterThan(200);
    });
});
