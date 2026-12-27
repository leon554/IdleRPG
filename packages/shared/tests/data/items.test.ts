import { describe, expect, it } from "vitest";
import { tierRequirements } from "../../src/gameData/balance.js";
import { CATEGORIES } from "../../src/gameData/categories.js";
import { EQUIPMENT } from "../../src/gameData/equipment/index.js";
import { equipmentFitsSlot, SLOTS } from "../../src/gameData/equipment/slots.js";
import { GATHERING_GROUPS } from "../../src/gameData/gathering.js";
import { calculateCraftXp, MAX_LEVEL } from "../../src/gameData/progression.js";
import { RARITY_LIST } from "../../src/gameData/rarities.js";
import { RECIPES } from "../../src/gameData/recipes.js";
import { RESOURCES } from "../../src/gameData/resources.js";
import { TIERS } from "../../src/gameData/tiers.js";

const recipes = Object.entries(RECIPES);
const outputOf = (recipe: (typeof RECIPES)[keyof typeof RECIPES]): string =>
    "resource" in recipe.output ? recipe.output.resource : recipe.output.equipment;
const craftable = new Set(recipes.map(([, r]) => outputOf(r)));
const gatherable = new Set<string>(Object.values(GATHERING_GROUPS).flatMap((g) => [g.mainResource, ...Object.keys(g.secondary)]));

describe("resources", () => {
    it("can all be gathered or crafted", () => {
        expect(Object.keys(RESOURCES).filter((id) => !craftable.has(id) && !gatherable.has(id))).toEqual([]);
    });
});

describe("equipment", () => {
    it("all has a recipe", () => {
        expect(Object.keys(EQUIPMENT).filter((id) => !craftable.has(id))).toEqual([]);
    });

    it("all exists in at least one rarity", () => {
        expect(Object.entries(EQUIPMENT).filter(([, e]) => Object.keys(e.stats).length === 0).map(([id]) => id)).toEqual([]);
    });

    it("all fits at least one slot", () => {
        const slots = Object.values(SLOTS);
        const unequippable = Object.entries(EQUIPMENT)
            .filter(([, e]) => !slots.some((s) => equipmentFitsSlot({ typeId: e.type, categoryIds: e.categories }, { equipmentTypeId: s.equipmentType, categoryId: s.category })))
            .map(([id]) => id);
        expect(unequippable).toEqual([]);
    });

    it("has reachable level requirements", () => {
        expect(Object.entries(EQUIPMENT).filter(([, e]) => e.levelRequirement < 1 || e.levelRequirement > MAX_LEVEL).map(([id]) => id)).toEqual([]);
    });

    it("never loses gathering points as rarity goes up", () => {
        const dropping = Object.entries(EQUIPMENT)
            .filter(([, e]) => {
                const points = RARITY_LIST.flatMap(({ id }) => e.stats[id]?.gatheringPoints ?? []);
                return points.some((value, i) => i > 0 && value < points[i - 1]);
            })
            .map(([id]) => id);
        expect(dropping).toEqual([]);
    });

    it.each([
        ["iron_spear", 5],
        ["iron_lantern", 2.5],
        ["cobalt_spear", 10],
        ["cobalt_lantern", 5],
    ] as const)("gives a common %s %d gathering points", (id, gatheringPoints) => {
        expect(EQUIPMENT[id].stats.common?.gatheringPoints).toBe(gatheringPoints);
    });
});

describe("recipes", () => {
    it("all need at least one input", () => {
        expect(recipes.filter(([, r]) => Object.keys(r.inputs).length === 0).map(([id]) => id)).toEqual([]);
    });

    it("only use positive input amounts", () => {
        expect(recipes.filter(([, r]) => Object.values(r.inputs).some((amount) => !(amount! > 0))).map(([id]) => id)).toEqual([]);
    });

    it("never use their own output as an input", () => {
        expect(recipes.filter(([, r]) => outputOf(r) in r.inputs).map(([id]) => id)).toEqual([]);
    });

    it("all make at least one item", () => {
        expect(recipes.filter(([, r]) => !(r.outputQuantity > 0)).map(([id]) => id)).toEqual([]);
    });

    it("have reachable level requirements", () => {
        expect(recipes.filter(([, r]) => r.levelRequirement < 1 || r.levelRequirement > MAX_LEVEL).map(([id]) => id)).toEqual([]);
    });
});

describe("gathering groups", () => {
    it("have reachable level requirements", () => {
        expect(Object.entries(GATHERING_GROUPS).filter(([, g]) => g.levelRequirement < 1 || g.levelRequirement > MAX_LEVEL).map(([id]) => id)).toEqual([]);
    });

    it("have secondary drop chances between 0 and 1", () => {
        const bad = Object.entries(GATHERING_GROUPS).flatMap(([id, g]) =>
            Object.entries(g.secondary).flatMap(([resource, chance]) => (chance! > 0 && chance! <= 1 ? [] : [`${id}: ${resource} ${chance}`])),
        );
        expect(bad).toEqual([]);
    });
});

describe("jewelcrafting", () => {
    const inputTotal = (inputs: Partial<Record<string, number>>) => Object.values(inputs).reduce<number>((sum, amount) => sum + (amount ?? 0), 0);

    it.each(TIERS)("cuts tier $tier gems for the same cost and xp as weaving cloth", ({ materials, levelRequirement }) => {
        const cut = RECIPES[materials.cut_gem];
        const cloth = RECIPES[materials.cloth];
        expect(cut.inputs).toEqual({ [materials.gem]: 2 });
        expect(cut.levelRequirement).toBe(levelRequirement);
        expect(calculateCraftXp(CATEGORIES.jewelcrafting.xpRate, cut.tier, inputTotal(cut.inputs), 1))
            .toBe(calculateCraftXp(CATEGORIES.tailoring.xpRate, cloth.tier, inputTotal(cloth.inputs), 1));
    });

    it.each(TIERS)("sets a tier $tier cut gem in every ring", ({ materials }) => {
        expect(RECIPES[`${materials.gem}_ring`].inputs).toEqual({ [materials.bar]: 1, [materials.cut_gem]: 1 });
    });

    it.each(TIERS)("has matching tier $tier ore and gem veins that drop each other", ({ materials, gatheringLevelRequirement }) => {
        const veins = Object.values(GATHERING_GROUPS);
        const gemVein = veins.find((g) => g.mainResource === materials.gem);
        const oreVein = veins.find((g) => g.mainResource === materials.ore);
        expect(gemVein?.levelRequirement).toBe(gatheringLevelRequirement);
        expect(oreVein?.levelRequirement).toBe(gatheringLevelRequirement);
        expect(gemVein?.secondary).toEqual({ [materials.ore]: 0.05 });
        expect(oreVein?.secondary[materials.gem]).toBe(0.05);
    });
});

describe("tiers", () => {
    it("are numbered from 1 in order", () => {
        expect(TIERS.map((t) => t.tier)).toEqual(TIERS.map((_, i) => i + 1));
    });

    it("unlock at increasing levels within the level cap", () => {
        TIERS.slice(1).forEach((tier, i) => expect(tier.levelRequirement).toBeGreaterThan(TIERS[i].levelRequirement));
        for (const tier of TIERS) expect(tier.levelRequirement).toBeLessThanOrEqual(MAX_LEVEL);
    });

    it("get harder with every tier", () => {
        for (let tier = 2; tier <= TIERS.length; tier++) {
            const before = tierRequirements(tier - 1);
            const after = tierRequirements(tier);
            expect(after.progressRequirement).toBeGreaterThan(before.progressRequirement);
            expect(after.qualityRequirement).toBeGreaterThan(before.qualityRequirement);
            expect(after.yieldRequirement).toBeGreaterThan(before.yieldRequirement);
        }
    });
});

describe("rarities", () => {
    it("have tiers numbered from 1 in order", () => {
        expect(RARITY_LIST.map((r) => r.tier)).toEqual(RARITY_LIST.map((_, i) => i + 1));
    });

    it("get rarer with every tier", () => {
        RARITY_LIST.slice(1).forEach((rarity, i) => expect(rarity.odds).toBeLessThan(RARITY_LIST[i].odds));
    });
});
