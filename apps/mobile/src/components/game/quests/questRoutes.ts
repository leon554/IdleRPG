import { CATEGORIES, EQUIPMENT, RECIPES, RESOURCES, type CategoryId, type QuestObjective } from "@idlerpg/shared";
import type { Href } from "expo-router";

const categoryRoute = (category: CategoryId, tab?: "equipment"): Href => {
    const pathname = CATEGORIES[category].type === "gathering"
        ? "/home/category-gathering-groups/[category]"
        : "/home/category-recipes/[category]";
    return { pathname, params: tab ? { category, tab } : { category } };
};

export const objectiveRoute = (objective: QuestObjective): Href | null => {
    if (objective.type === "gather") return categoryRoute(RESOURCES[objective.resource].category);
    if (objective.type === "craft") return categoryRoute(RECIPES[objective.recipe].category);

    const category = EQUIPMENT[objective.equipment].categories[0];
    return category ? categoryRoute(category, "equipment") : null;
};
