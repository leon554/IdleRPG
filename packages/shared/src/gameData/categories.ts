import type { CategoryDef } from "./types.js";

export const BASE_CATEGORY_STATS = {
    baseProgress: 10,
    baseQuality: 10,
    baseYield: 10,
    baseGatheringPoints: 150,
};

const gathering = (name: string): CategoryDef => ({ name, type: "gathering", xpRate: 10, ...BASE_CATEGORY_STATS });
const crafting = (name: string): CategoryDef => ({ name, type: "crafting", xpRate: 15, ...BASE_CATEGORY_STATS });

export const CATEGORIES = {
    mining: gathering("Mining"),
    logging: gathering("Logging"),
    foraging: gathering("Foraging"),
    hunting: gathering("Hunting"),
    smithing: crafting("Smithing"),
    woodworking: crafting("Woodworking"),
    tooling: crafting("Tooling"),
    tailoring: crafting("Tailoring"),
    leatherworking: crafting("Leatherworking"),
};

export type CategoryId = keyof typeof CATEGORIES;
