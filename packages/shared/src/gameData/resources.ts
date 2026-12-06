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
    gold: resource("mining", "Gold", 2),
    diamond: resource("mining", "Diamond", 3),
    mossium: resource("mining", "Mossium", 4),
    magmite: resource("mining", "Magmite", 5),
    quartz: resource("mining", "Quartz", 1),
    clay: resource("mining", "Clay", 1),
    amethyst: resource("mining", "Amethyst", 2),
    coal: resource("mining", "Coal", 2),
    emerald: resource("mining", "Emerald", 3),
    ruby: resource("mining", "Ruby", 4),
    diamond_shard: resource("mining", "Diamond Shard", 5),

    pine_log: resource("logging", "Pine Log", 1),
    oak_log: resource("logging", "Oak Log", 2),
    maple_log: resource("logging", "Maple Log", 3),
    mahogany_log: resource("logging", "Mahogany Log", 4),
    redwood_log: resource("logging", "Redwood Log", 5),
    sticks: resource("logging", "Sticks", 1),
    pinecone: resource("logging", "Pinecone", 1),
    acorn: resource("logging", "Acorn", 2),
    maple_sap: resource("logging", "Maple Sap", 3),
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
    gold_bar: resource("smithing", "Gold Bar", 2),
    diamond_bar: resource("smithing", "Diamond Bar", 3),
    mossium_bar: resource("smithing", "Mossium Bar", 4),
    magmite_bar: resource("smithing", "Magmite Bar", 5),

    pine_planks: resource("woodworking", "Pine Planks", 1),
    oak_planks: resource("woodworking", "Oak Planks", 2),
    maple_planks: resource("woodworking", "Maple Planks", 3),
    mahogany_planks: resource("woodworking", "Mahogany Planks", 4),
    redwood_planks: resource("woodworking", "Redwood Planks", 5),
};

export type ResourceId = keyof typeof RESOURCES;
