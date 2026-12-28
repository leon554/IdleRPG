import { unitSellPrice } from "./economy.js";
import { EQUIPMENT } from "./equipment/index.js";
import type { ItemRef } from "./itemKinds.js";
import { RARITIES } from "./rarities.js";
import { RECIPES } from "./recipes.js";
import { RESOURCES } from "./resources.js";
import type { RarityDef, RecipeDef, ResourceDef } from "./types.js";

const findOwn = <T>(record: Record<string, T>, id: string): T | undefined => (Object.hasOwn(record, id) ? record[id] : undefined);

const rawMaterialsPrice = (itemId: string, rarityTier: number): number => {
    const recipe = findOwn<RecipeDef>(RECIPES, itemId);
    if (!recipe) return unitSellPrice(findOwn<ResourceDef>(RESOURCES, itemId)?.vendorPrice ?? 0, rarityTier);

    const inputsPrice = Object.entries(recipe.inputs).reduce(
        (total, [inputId, amount]) => total + amount * rawMaterialsPrice(inputId, rarityTier),
        0,
    );
    return Math.floor(inputsPrice / recipe.outputQuantity);
};

export const vendorSellPrice = ({ type, id }: ItemRef, rarityId: string): number | null => {
    const rarity = findOwn<RarityDef>(RARITIES, rarityId);
    if (!rarity || !Object.hasOwn(type === "resource" ? RESOURCES : EQUIPMENT, id)) return null;
    return rawMaterialsPrice(id, rarity.tier);
};
