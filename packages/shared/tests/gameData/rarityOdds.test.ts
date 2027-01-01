import { describe, expect, it } from "vitest";
import { RARITY_LIST, type RarityId } from "../../src/gameData/rarities.js";
import { craftingRarityOdds, gatheringRarityOdds, RARITY_TUNING, rollRarity, type RarityOdds } from "../../src/gameData/rarityOdds.js";
import { seededRandom } from "../helpers/random.js";

const REQUIREMENT = 100;
const qualities = [0, 10, 25, 50, 75, 90, 100];
const total = (odds: RarityOdds) => Object.values<number | undefined>(odds).reduce<number>((sum, chance) => sum + (chance ?? 0), 0);
const gather = (quality: number, requirement = REQUIREMENT) => gatheringRarityOdds(RARITY_LIST, { quality, requirement });
const craft = (quality: number, inputs: { rarityId: RarityId; amount: number }[], allowedRarityIds?: RarityId[]) =>
    craftingRarityOdds(RARITY_LIST, { quality, requirement: REQUIREMENT, inputs, allowedRarityIds }, []);
const baseOdds = () => {
    const weight = RARITY_LIST.reduce((sum, r) => sum + r.odds, 0);
    return Object.fromEntries(RARITY_LIST.map((r) => [r.id, r.odds / weight]));
};

describe("gatheringRarityOdds", () => {
    it.each(qualities)("adds up to 1 at quality %i", (quality) => {
        expect(total(gather(quality))).toBeCloseTo(1, 10);
    });

    it("gives every rarity a chance", () => {
        expect(Object.keys(gather(50)).sort()).toEqual(RARITY_LIST.map((r) => r.id).sort());
        for (const chance of Object.values(gather(0))) expect(chance).toBeGreaterThan(0);
    });

    it("uses the base odds at zero quality", () => {
        const odds = gather(0);
        for (const [id, chance] of Object.entries(baseOdds())) expect(odds[id as RarityId]).toBeCloseTo(chance, 12);
    });

    it("shifts chance from common towards rarer tiers as quality rises", () => {
        for (let i = 1; i < qualities.length; i++) {
            const before = gather(qualities[i - 1]);
            const after = gather(qualities[i]);
            expect(after.common!).toBeLessThan(before.common!);
            expect(after.mythical!).toBeGreaterThan(before.mythical!);
        }
    });

    it("treats quality above the requirement as exactly meeting it", () => {
        expect(gather(250)).toEqual(gather(REQUIREMENT));
    });

    it("treats negative quality as zero", () => {
        expect(gather(-20)).toEqual(gather(0));
    });

    it("uses the base odds when there is no quality requirement", () => {
        expect(gather(80, 0)).toEqual(gather(0));
    });
});

describe("craftingRarityOdds", () => {
    it.each(qualities)("adds up to 1 at quality %i", (quality) => {
        expect(total(craft(quality, [{ rarityId: "rare", amount: 2 }, { rarityId: "common", amount: 3 }]))).toBeCloseTo(1, 10);
    });

    it("matches gathering odds when every input is common", () => {
        for (const quality of qualities) {
            expect(craft(quality, [{ rarityId: "common", amount: 4 }])).toEqual(gather(quality));
        }
    });

    it("ignores input rarity at zero quality", () => {
        expect(craft(0, [{ rarityId: "epic", amount: 4 }])).toEqual(gather(0));
    });

    it("uses a sensible input share", () => {
        expect(RARITY_TUNING.craftInputShare).toBeGreaterThan(0);
        expect(RARITY_TUNING.craftInputShare).toBeLessThanOrEqual(1);
    });

    it("reserves the input share for the input rarity at full quality", () => {
        expect(craft(REQUIREMENT, [{ rarityId: "rare", amount: 4 }]).rare!).toBeGreaterThanOrEqual(RARITY_TUNING.craftInputShare);
    });

    it("scales the reserved share with quality", () => {
        const half = craft(REQUIREMENT / 2, [{ rarityId: "rare", amount: 4 }]).rare!;
        expect(half).toBeGreaterThanOrEqual(RARITY_TUNING.craftInputShare / 2);
        expect(half).toBeLessThan(craft(REQUIREMENT, [{ rarityId: "rare", amount: 4 }]).rare!);
    });

    it("splits the input share by how much of each rarity goes in", () => {
        const odds = craft(REQUIREMENT, [{ rarityId: "rare", amount: 3 }, { rarityId: "epic", amount: 1 }]);
        expect(odds.rare!).toBeGreaterThanOrEqual(RARITY_TUNING.craftInputShare * 0.75);
        expect(odds.epic!).toBeGreaterThanOrEqual(RARITY_TUNING.craftInputShare * 0.25);
        expect(odds.rare!).toBeGreaterThan(odds.epic!);
    });

    it("gives better odds for rarer inputs", () => {
        const commonInputs = craft(60, [{ rarityId: "common", amount: 4 }]);
        const rareInputs = craft(60, [{ rarityId: "rare", amount: 4 }]);
        expect(rareInputs.rare!).toBeGreaterThan(commonInputs.rare!);
    });

    it("only returns allowed rarities", () => {
        const odds = craft(REQUIREMENT, [{ rarityId: "rare", amount: 2 }], ["common", "uncommon"]);
        expect(Object.keys(odds).sort()).toEqual(["common", "uncommon"]);
        expect(total(odds)).toBeCloseTo(1, 10);
    });

    it("moves a share from a disallowed input down to the best allowed tier below it", () => {
        const odds = craft(REQUIREMENT, [{ rarityId: "mythical", amount: 2 }], ["common", "uncommon", "rare"]);
        expect(odds.mythical).toBeUndefined();
        expect(odds.rare!).toBeGreaterThanOrEqual(RARITY_TUNING.craftInputShare);
    });

    it("falls back to every rarity when none of the allowed rarities exist", () => {
        const odds = craftingRarityOdds(RARITY_LIST as { id: string; tier: number; odds: number }[], {
            quality: 50,
            requirement: REQUIREMENT,
            inputs: [],
            allowedRarityIds: ["nope"],
        }, []);
        expect(Object.keys(odds)).toHaveLength(RARITY_LIST.length);
    });

    it("handles a craft with no inputs", () => {
        expect(craft(50, [])).toEqual(gather(50));
    });
});

describe("rollRarity", () => {
    const odds = { common: 0.25, rare: 0.75 };

    it("picks the first rarity for the lowest roll and the last for the highest", () => {
        expect(rollRarity(odds, () => 0)).toBe("common");
        expect(rollRarity(odds, () => 0.9999999)).toBe("rare");
    });

    it("moves to the next rarity exactly at a boundary", () => {
        expect(rollRarity(odds, () => 0.2499999)).toBe("common");
        expect(rollRarity(odds, () => 0.25)).toBe("rare");
    });

    it("never picks a rarity with zero chance", () => {
        const random = seededRandom(3);
        for (let i = 0; i < 1000; i++) expect(rollRarity({ common: 0.5, epic: 0, rare: 0.5 }, random)).not.toBe("epic");
    });

    it("works with odds that do not add up to 1", () => {
        expect(rollRarity({ common: 2, rare: 6 }, () => 0.2)).toBe("common");
        expect(rollRarity({ common: 2, rare: 6 }, () => 0.3)).toBe("rare");
    });

    it("matches the odds over many rolls", () => {
        const target = { common: 0.6, uncommon: 0.3, rare: 0.1 };
        const random = seededRandom(4);
        const rolls = 100_000;
        const counts: Record<string, number> = {};
        for (let i = 0; i < rolls; i++) {
            const id = rollRarity(target, random);
            counts[id] = (counts[id] ?? 0) + 1;
        }
        for (const [id, chance] of Object.entries(target)) expect(counts[id] / rolls).toBeCloseTo(chance, 2);
    });
});
