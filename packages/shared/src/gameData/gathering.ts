import type { ResourceId } from "./resources.js";
import type { GatheringGroupDef } from "./types.js";

const group = (
    name: string,
    mainResource: ResourceId,
    levelRequirement: number,
    secondary: GatheringGroupDef["secondary"],
): GatheringGroupDef => ({ name, mainResource, levelRequirement, xpRequirement: 0, secondary });

export const GATHERING_GROUPS = {
    iron_vein: group("Iron Vein", "iron", 1, { quartz: 0.1, clay: 0.05 }),
    cobalt_vein: group("Cobalt Vein", "cobalt", 10, { amethyst: 0.2, coal: 0.08 }),
    obsidian_vein: group("Obsidian Vein", "obsidian", 25, { emerald: 0.15, cobalt: 0.04 }),
    rhodonite_vein: group("Rhodonite Vein", "rhodonite", 45, { ruby: 0.15, obsidian: 0.03 }),
    magmite_vein: group("Magmite Vein", "magmite", 70, { diamond_shard: 0.1, rhodonite: 0.01 }),

    pine_tree: group("Pine Tree", "pine_log", 1, { sticks: 0.25, pinecone: 0.08 }),
    maple_tree: group("Maple Tree", "maple_log", 10, { pine_log: 0.2, maple_sap: 0.1 }),
    oak_tree: group("Oak Tree", "oak_log", 25, { maple_log: 0.15, acorn: 0.08 }),
    redwood_tree: group("Redwood Tree", "redwood_log", 45, { oak_log: 0.15, vines: 0.05 }),
    ash_tree: group("Ash Tree", "ash_log", 70, { redwood_log: 0.1, ancient_seed: 0.01 }),

    jute_patch: group("Jute Patch", "jute", 1, { seeds: 0.2, moss: 0.08 }),
    hemp_patch: group("Hemp Patch", "hemp", 10, { jute: 0.2, hempseed: 0.08 }),
    flax_field: group("Flax Field", "flax", 25, { hemp: 0.15, linseed: 0.08 }),
    silkworm_grove: group("Silkworm Grove", "silk", 45, { flax: 0.15, cocoon: 0.04 }),
    spider_nest: group("Spider Nest", "spider_silk", 70, { silk: 0.1, venom_sac: 0.01 }),

    rabbit_burrow: group("Rabbit Burrow", "rabbit_hide", 1, { bone: 0.2, rabbit_foot: 0.03 }),
    deer_herd: group("Deer Herd", "deer_hide", 10, { rabbit_hide: 0.2, antler: 0.08 }),
    boar_den: group("Boar Den", "boar_hide", 25, { deer_hide: 0.15, tusk: 0.06 }),
    wolf_pack: group("Wolf Pack", "wolf_hide", 45, { boar_hide: 0.15, wolf_fang: 0.05 }),
    bear_cave: group("Bear Cave", "bear_hide", 70, { wolf_hide: 0.1, bear_claw: 0.01 }),
};
