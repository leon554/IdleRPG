import { describe, expect, it } from "vitest";
import { EQUIPMENT } from "../../src/gameData/equipment/index.js";
import { RARITY_LIST } from "../../src/gameData/rarities.js";
import { RECIPES } from "../../src/gameData/recipes.js";
import { RESOURCES } from "../../src/gameData/resources.js";
import type { RecipeDef } from "../../src/gameData/types.js";
import { vendorSellPrice } from "../../src/gameData/vendorPricing.js";

const resourcePrice = (id: string, rarityId = "common") => vendorSellPrice({ type: "resource", id }, rarityId);
const equipmentPrice = (id: string, rarityId = "common") => vendorSellPrice({ type: "equipment", id }, rarityId);

describe("vendorSellPrice", () => {
    it("prices raw materials from their own vendor price", () => {
        expect(resourcePrice("iron")).toBe(2);
        expect(resourcePrice("coal")).toBe(3);
        expect(resourcePrice("coal", "mythical")).toBe(729);
    });

    it("prices processed resources from their raw materials", () => {
        expect(resourcePrice("iron_bar")).toBe(7);
        expect(resourcePrice("pine_planks")).toBe(4);
        expect(resourcePrice("iron_bar", "rare")).toBe(43);
    });

    it("prices equipment from its raw materials at its own rarity", () => {
        expect(equipmentPrice("iron_pickaxe")).toBe(22);
        expect(equipmentPrice("iron_pickaxe", "mythical")).toBe(1_970);
        expect(equipmentPrice("iron_lantern")).toBe(10);
        expect(equipmentPrice("magmite_pickaxe", "mythical")).toBe(374_706);
        expect(equipmentPrice("jute_shirt", "mythical")).toBe(256);
    });

    it("prices every item as the sum of its direct inputs at every rarity", () => {
        const recipes = RECIPES as Record<string, RecipeDef>;
        const items = [
            ...Object.keys(RESOURCES).map((id) => ({ type: "resource" as const, id })),
            ...Object.keys(EQUIPMENT).map((id) => ({ type: "equipment" as const, id })),
        ];
        for (const item of items) {
            for (const { id: rarityId } of RARITY_LIST) {
                const price = vendorSellPrice(item, rarityId);
                expect(price).toBeGreaterThan(0);
                if (item.type === "equipment") expect(recipes).toHaveProperty(item.id);
                const recipe = recipes[item.id];
                if (!recipe) continue;
                const inputs = Object.entries(recipe.inputs).reduce((sum, [id, amount]) => sum + amount * resourcePrice(id, rarityId)!, 0);
                expect(price).toBe(inputs);
            }
        }
    });

    it("returns null for unknown items and rarities", () => {
        expect(resourcePrice("iron_pickaxe")).toBeNull();
        expect(equipmentPrice("missing")).toBeNull();
        expect(resourcePrice("iron", "missing")).toBeNull();
    });
});
