import { BALANCE, tierRequirements } from "./balance.js";
import type { CategoryId } from "./categories.js";
import type { ResourceDef } from "./types.js";

const resource = (category: CategoryId, itemName: string, tier: number): ResourceDef => ({
    category,
    itemName,
    tier,
    ...tierRequirements(tier),
    vendorPrice: BALANCE.resourceVendorPrice(tier),
});

export const RESOURCES = {
    iron: resource("mining", "Iron", 1),
    cobalt: resource("mining", "Cobalt", 2),
    obsidian: resource("mining", "Obsidian", 3),
    rhodonite: resource("mining", "Rhodonite", 4),
    magmite: resource("mining", "Magmite", 5),
    quartz: resource("mining", "Quartz", 1),
    clay: resource("mining", "Clay", 1),
    amethyst: resource("mining", "Amethyst", 2),
    coal: resource("mining", "Coal", 2),
    emerald: resource("mining", "Emerald", 3),
    ruby: resource("mining", "Ruby", 4),
    diamond_shard: resource("mining", "Diamond Shard", 5),

    pine_log: resource("logging", "Pine Log", 1),
    maple_log: resource("logging", "Maple Log", 2),
    oak_log: resource("logging", "Oak Log", 3),
    redwood_log: resource("logging", "Redwood Log", 4),
    ash_log: resource("logging", "Ash Log", 5),
    sticks: resource("logging", "Sticks", 1),
    pinecone: resource("logging", "Pinecone", 1),
    maple_sap: resource("logging", "Maple Sap", 2),
    acorn: resource("logging", "Acorn", 3),
    vines: resource("logging", "Vines", 4),
    ancient_seed: resource("logging", "Ancient Seed", 5),

    jute: resource("foraging", "Jute", 1),
    hemp: resource("foraging", "Hemp", 2),
    flax: resource("foraging", "Flax", 3),
    silk: resource("foraging", "Silk", 4),
    spider_silk: resource("foraging", "Spider Silk", 5),

    jute_cloth: resource("tailoring", "Jute Cloth", 1),
    hemp_cloth: resource("tailoring", "Hemp Cloth", 2),
    flax_cloth: resource("tailoring", "Flax Cloth", 3),
    silk_cloth: resource("tailoring", "Silk Cloth", 4),
    spider_silk_cloth: resource("tailoring", "Spider Silk Cloth", 5),

    rough_leather: resource("leatherworking", "Rough Leather", 1),
    soft_leather: resource("leatherworking", "Soft Leather", 2),
    sturdy_leather: resource("leatherworking", "Sturdy Leather", 3),
    hardened_leather: resource("leatherworking", "Hardened Leather", 4),
    primal_leather: resource("leatherworking", "Primal Leather", 5),

    seeds: resource("foraging", "Seeds", 1),
    moss: resource("foraging", "Moss", 1),
    hempseed: resource("foraging", "Hempseed", 2),
    linseed: resource("foraging", "Linseed", 3),
    cocoon: resource("foraging", "Cocoon", 4),
    venom_sac: resource("foraging", "Venom Sac", 5),

    rabbit_hide: resource("hunting", "Rabbit Hide", 1),
    deer_hide: resource("hunting", "Deer Hide", 2),
    boar_hide: resource("hunting", "Boar Hide", 3),
    wolf_hide: resource("hunting", "Wolf Hide", 4),
    bear_hide: resource("hunting", "Bear Hide", 5),

    bone: resource("hunting", "Bone", 1),
    rabbit_foot: resource("hunting", "Rabbit Foot", 1),
    antler: resource("hunting", "Antler", 2),
    tusk: resource("hunting", "Tusk", 3),
    wolf_fang: resource("hunting", "Wolf Fang", 4),
    bear_claw: resource("hunting", "Bear Claw", 5),

    iron_bar: resource("smithing", "Iron Bar", 1),
    cobalt_bar: resource("smithing", "Cobalt Bar", 2),
    obsidian_bar: resource("smithing", "Obsidian Bar", 3),
    rhodonite_bar: resource("smithing", "Rhodonite Bar", 4),
    magmite_bar: resource("smithing", "Magmite Bar", 5),

    pine_planks: resource("woodworking", "Pine Planks", 1),
    maple_planks: resource("woodworking", "Maple Planks", 2),
    oak_planks: resource("woodworking", "Oak Planks", 3),
    redwood_planks: resource("woodworking", "Redwood Planks", 4),
    ash_planks: resource("woodworking", "Ash Planks", 5),
};

export type ResourceId = keyof typeof RESOURCES;
