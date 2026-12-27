import type { ResourceId } from "./resources.js";

const TIER_LEVELS = [
    { levelRequirement: 1, gatheringLevelRequirement: 1 },
    { levelRequirement: 10, gatheringLevelRequirement: 10 },
    { levelRequirement: 25, gatheringLevelRequirement: 25 },
    { levelRequirement: 45, gatheringLevelRequirement: 45 },
    { levelRequirement: 70, gatheringLevelRequirement: 70 },
];

const TIER_MATERIALS = {
    ore: ["iron", "cobalt", "obsidian", "rhodonite", "magmite"],
    bar: ["iron_bar", "cobalt_bar", "obsidian_bar", "rhodonite_bar", "magmite_bar"],
    coal: ["coal", "coal", "coal", "coal", "coal"],
    gem: ["quartz", "tanzanite", "amethyst", "kunzite", "ruby"],
    cut_gem: ["cut_quartz", "cut_tanzanite", "cut_amethyst", "cut_kunzite", "cut_ruby"],
    log: ["pine_log", "maple_log", "oak_log", "redwood_log", "ash_log"],
    planks: ["pine_planks", "maple_planks", "oak_planks", "redwood_planks", "ash_planks"],
    fibre: ["jute", "hemp", "flax", "silk", "spider_silk"],
    cloth: ["jute_cloth", "hemp_cloth", "flax_cloth", "silk_cloth", "spider_silk_cloth"],
    hide: ["rabbit_hide", "deer_hide", "boar_hide", "wolf_hide", "bear_hide"],
    leather: ["rough_leather", "soft_leather", "sturdy_leather", "hardened_leather", "primal_leather"],
} as const satisfies Record<string, readonly ResourceId[]>;

export type Material = keyof typeof TIER_MATERIALS;
export type MaterialId<M extends Material> = (typeof TIER_MATERIALS)[M][number];
export type MaterialAmounts = Partial<Record<Material, number>>;

export type Tier = {
    tier: number;
    levelRequirement: number;
    gatheringLevelRequirement: number;
    materials: { [M in Material]: MaterialId<M> };
};

export const TIERS: Tier[] = TIER_LEVELS.map((levels, i) => ({
    tier: i + 1,
    ...levels,
    materials: Object.fromEntries(Object.entries(TIER_MATERIALS).map(([material, ids]) => [material, ids[i]])) as Tier["materials"],
}));

export const materialInputs = (tier: Tier, amounts: MaterialAmounts): Partial<Record<ResourceId, number>> =>
    Object.fromEntries(Object.entries(amounts).map(([material, amount]) => [tier.materials[material as Material], amount]));
