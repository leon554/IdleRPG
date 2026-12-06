import type { ResourceId } from "./resources.js";

const TIER_LEVELS = [
    { levelRequirement: 1, gatheringLevelRequirement: 1 },
    { levelRequirement: 10, gatheringLevelRequirement: 10 },
    { levelRequirement: 25, gatheringLevelRequirement: 25 },
    { levelRequirement: 45, gatheringLevelRequirement: 45 },
    { levelRequirement: 75, gatheringLevelRequirement: 70 },
];

const TIER_MATERIALS = {
    ore: ["iron", "gold", "diamond", "mossium", "magmite"],
    bar: ["iron_bar", "gold_bar", "diamond_bar", "mossium_bar", "magmite_bar"],
    coal: ["coal", "coal", "coal", "coal", "coal"],
    log: ["pine_log", "oak_log", "maple_log", "mahogany_log", "redwood_log"],
    planks: ["pine_planks", "oak_planks", "maple_planks", "mahogany_planks", "redwood_planks"],
    fibre: ["jute", "hemp", "flax", "silk", "spider_silk"],
    cloth: ["jute_cloth", "hemp_cloth", "flax_cloth", "silk_cloth", "spider_silk_cloth"],
    hide: ["rabbit_hide", "deer_hide", "boar_hide", "wolf_hide", "bear_hide"],
    leather: ["rough_leather", "soft_leather", "sturdy_leather", "hardened_leather", "primal_leather"],
    gem: ["quartz", "amethyst", "emerald", "ruby", "diamond_shard"],
    trophy: ["bone", "antler", "tusk", "wolf_fang", "bear_claw"],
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
