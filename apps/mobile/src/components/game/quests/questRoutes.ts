import { CATEGORIES, EQUIPMENT, QuestEvent, RECIPES, RESOURCES, type CategoryId} from "@idlerpg/shared";
import type { Href } from "expo-router";

const categoryRoute = (category: CategoryId, tab?: "equipment"): Href => {
    const pathname = CATEGORIES[category].type === "gathering"
        ? "/home/category-gathering-groups/[category]"
        : "/home/category-recipes/[category]";
    return { pathname, params: tab ? { category, tab } : { category } };
};

export const objectiveRoute = (objective: QuestEvent): Href | null => {
    if (objective.type === "gather") return categoryRoute(RESOURCES[objective.resourceId].category);
    if (objective.type === "craft"){
        return categoryRoute(recipeFor(objective)!.category);
    }
    if(objective.type == "equip"){
        const { type, categories } = EQUIPMENT[objective.equipmentId];
        const category = type === "jewelry" ? "jewelcrafting" : categories[0];
        return category ? categoryRoute(category, "equipment") : null;
    }
    if(objective.type == "xp" || objective.type == "level"){
        return categoryRoute(objective.categoryId);
    }
    return null
};

const recipeFor = (objective: Extract<QuestEvent, { type: "craft" }>) =>
    Object.values(RECIPES).find((recipe) =>
        objective.itemType === "resource"
            ? "resource" in recipe.output && recipe.output.resource === objective.resourceId
            : "equipment" in recipe.output && recipe.output.equipment === objective.equipmentId,
);