import { RECIPES, RESOURCES, type Recipe, type ResourceId } from "@idlerpg/shared";
import type { ItemRef } from "@/util/items";
import { GameDataUtil } from "@/util/game-data-util";

export type RecipeGroup = {
    key: string;         
    recipes: Recipe[];   
};

export const recipeOutput = (r: Recipe): ItemRef =>
    r.outputResource ? { type: "resource", id: r.outputResource.id } : { type: "equipment", id: r.outputEquipment?.id ?? "" };

export const recipeOutputName = (r: Recipe) => r.outputResource?.itemName ?? r.outputEquipment?.name ?? r.recipe.name;

export const recipeUnlocked = (r: Recipe, level: number | undefined) =>
    r.recipe.levelRequirement <= 1 || (level ?? 0) >= r.recipe.levelRequirement;

export const recipeUsesResource = (r: Recipe, resourceId: string) =>
    r.requiredResources.some((input) => input.resourceId === resourceId);

export function groupRecipesByOutput(recipes: Recipe[]): RecipeGroup[] {
    const groups = new Map<string, Recipe[]>();
    for (const r of recipes) {
        const { type, id } = recipeOutput(r);
        const key = `${type}:${id}`;
        groups.set(key, [...(groups.get(key) ?? []), r]);
    }
    return [...groups].map(([key, list]) => ({
        key,
        recipes: list.sort((a, b) => a.recipe.levelRequirement - b.recipe.levelRequirement),
    }));
}

const outputTier = (r: Recipe) => r.outputResource?.tier ?? r.outputEquipment?.tier ?? 1;

const inputTier = (r: Recipe) =>
    Math.max(1, ...r.requiredResources.map((input) => RESOURCES[input.resourceId as ResourceId]?.tier ?? 1));

export const recipeGroupTier = (group: RecipeGroup) =>
    group.recipes.length > 1
        ? Math.min(...group.recipes.map(inputTier))
        : outputTier(group.recipes[0]);

const byRecipeGroupTier = GameDataUtil.byTierThenDefinition<RecipeGroup>(recipeGroupTier, (g) => g.recipes[0].recipe.id, RECIPES);

export const sortRecipeGroups = (groups: RecipeGroup[]) => groups.sort(byRecipeGroupTier);
