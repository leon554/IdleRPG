import type { CategoryDef } from "./types.js";

export const BASE_CATEGORY_STATS = {
    baseProgress: 10,
    baseQuality: 10,
    baseYield: 10,
    baseGatheringPoints: 150,
};

const GATHERING_XP_RATE = 62;

const gathering = (name: string): CategoryDef => ({ name, type: "gathering", xpRate: GATHERING_XP_RATE, ...BASE_CATEGORY_STATS });
const crafting = (name: string, xpRate: number): CategoryDef => ({ name, type: "crafting", xpRate, ...BASE_CATEGORY_STATS });

export const CATEGORIES = {
    mining: gathering("Mining"),
    logging: gathering("Logging"),
    foraging: gathering("Foraging"),
    hunting: gathering("Hunting"),
    smithing: crafting("Smithing", 24),
    woodworking: crafting("Woodworking", 36),
    tooling: crafting("Tooling", 18),
    tailoring: crafting("Tailoring", 36),
    leatherworking: crafting("Leatherworking", 36),
    jewelcrafting: crafting("Jewelcrafting", 18),
};

export type CategoryId = keyof typeof CATEGORIES;
