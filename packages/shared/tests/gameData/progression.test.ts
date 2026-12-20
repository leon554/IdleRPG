import { describe, expect, it } from "vitest";
import { calculateCraftXp, calculateXp, levelForXp, MAX_LEVEL, XP_CURVE, xpForLevel } from "../../src/gameData/progression.js";

const levels = Array.from({ length: MAX_LEVEL }, (_, i) => i + 1);

describe("xpForLevel", () => {
    it("starts at 0 xp for level 1", () => {
        expect(xpForLevel(1)).toBe(0);
    });

    it("returns 0 for levels below 1", () => {
        expect(xpForLevel(0)).toBe(0);
        expect(xpForLevel(-5)).toBe(0);
    });

    it("needs exactly the curve scale for level 2", () => {
        expect(xpForLevel(2)).toBe(XP_CURVE.scale);
    });

    it("returns whole numbers", () => {
        for (const level of levels) expect(Number.isInteger(xpForLevel(level))).toBe(true);
    });

    it("strictly increases with every level", () => {
        for (const level of levels.slice(1)) {
            expect(xpForLevel(level)).toBeGreaterThan(xpForLevel(level - 1));
        }
    });

    it("makes every level cost more than the one before", () => {
        for (const level of levels.slice(2)) {
            const cost = xpForLevel(level) - xpForLevel(level - 1);
            const previousCost = xpForLevel(level - 1) - xpForLevel(level - 2);
            expect(cost).toBeGreaterThan(previousCost);
        }
    });

    it("keeps max level xp within safe integer range", () => {
        expect(Number.isSafeInteger(xpForLevel(MAX_LEVEL))).toBe(true);
    });
});

describe("levelForXp", () => {
    it("is level 1 at 0 xp", () => {
        expect(levelForXp(0)).toBe(1);
    });

    it("is level 1 for negative xp", () => {
        expect(levelForXp(-100)).toBe(1);
    });

    it.each(levels)("reaches level %i at exactly its xp threshold", (level) => {
        expect(levelForXp(xpForLevel(level))).toBe(level);
    });

    it.each(levels.slice(1))("is still one level below %i one xp short of the threshold", (level) => {
        expect(levelForXp(xpForLevel(level) - 1)).toBe(level - 1);
    });

    it("stays on the same level between thresholds", () => {
        for (const level of levels.slice(0, -1)) {
            const midpoint = Math.floor((xpForLevel(level) + xpForLevel(level + 1)) / 2);
            expect(levelForXp(midpoint)).toBe(level);
        }
    });

    it("caps at max level", () => {
        expect(levelForXp(xpForLevel(MAX_LEVEL) + 1)).toBe(MAX_LEVEL);
        expect(levelForXp(xpForLevel(MAX_LEVEL) * 10)).toBe(MAX_LEVEL);
        expect(levelForXp(Number.MAX_SAFE_INTEGER)).toBe(MAX_LEVEL);
    });

    it("never goes down as xp increases", () => {
        let previous = levelForXp(0);
        for (let xp = 0; xp <= xpForLevel(MAX_LEVEL); xp += 99_991) {
            const level = levelForXp(xp);
            expect(level).toBeGreaterThanOrEqual(previous);
            previous = level;
        }
    });
});

describe("calculateXp", () => {
    it("multiplies rate, item tier, rarity tier and amount", () => {
        expect(calculateXp(2, 3, 4, 5)).toBe(120);
    });

    it("defaults to an amount of 1", () => {
        expect(calculateXp(2, 3, 4)).toBe(24);
    });

    it("gives 0 xp for 0 items", () => {
        expect(calculateXp(2, 3, 4, 0)).toBe(0);
    });

    it("scales linearly with amount", () => {
        expect(calculateXp(7, 2, 3, 10)).toBe(calculateXp(7, 2, 3) * 10);
    });
});

describe("calculateCraftXp", () => {
    it("counts every input of every craft", () => {
        expect(calculateCraftXp(2, 3, 4, 1, 5)).toBe(calculateXp(2, 3, 1, 20));
    });

    it("defaults to a single craft", () => {
        expect(calculateCraftXp(2, 3, 4, 1)).toBe(calculateXp(2, 3, 1, 4));
    });

    it("treats recipes with no inputs as one input", () => {
        expect(calculateCraftXp(2, 3, 0, 1)).toBe(calculateXp(2, 3, 1, 1));
        expect(calculateCraftXp(2, 3, -2, 1)).toBe(calculateXp(2, 3, 1, 1));
    });

    it("gives more xp for higher rarities", () => {
        expect(calculateCraftXp(2, 3, 4, 3)).toBeGreaterThan(calculateCraftXp(2, 3, 4, 2));
    });

    it("gives 0 xp for 0 crafts", () => {
        expect(calculateCraftXp(2, 3, 4, 1, 0)).toBe(0);
    });
});
