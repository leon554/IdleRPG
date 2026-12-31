import type { ResourceId } from "./resources.js";
import type { GatheringGroupDef } from "./types.js";

const SIDE_DROP_CHANCE = 0.1;
const COAL_DROP_CHANCE = 0.1;

const group = (
    name: string,
    mainResource: ResourceId,
    levelRequirement: number,
    secondary: GatheringGroupDef["secondary"],
): GatheringGroupDef => ({ name, mainResource, levelRequirement, xpRequirement: 0, secondary });

const vein = (name: string, mainResource: ResourceId, levelRequirement: number) =>
    group(name, mainResource, levelRequirement, { coal: COAL_DROP_CHANCE });

const gemVein = (name: string, mainResource: ResourceId, levelRequirement: number) =>
    group(name, mainResource, levelRequirement, {});

const site = (name: string, mainResource: ResourceId, levelRequirement: number, sideDrop: ResourceId) =>
    group(name, mainResource, levelRequirement, { [sideDrop]: SIDE_DROP_CHANCE });

export const GATHERING_GROUPS = {
    iron_vein: vein("Iron Vein", "iron", 1),
    cobalt_vein: vein("Cobalt Vein", "cobalt", 10),
    obsidian_vein: vein("Obsidian Vein", "obsidian", 25),
    rhodonite_vein: vein("Rhodonite Vein", "rhodonite", 45),
    magmite_vein: vein("Magmite Vein", "magmite", 70),

    quartz_vein: gemVein("Quartz Vein", "quartz", 1),
    tanzanite_vein: gemVein("Tanzanite Vein", "tanzanite", 10),
    amethyst_vein: gemVein("Amethyst Vein", "amethyst", 25),
    kunzite_vein: gemVein("Kunzite Vein", "kunzite", 45),
    ruby_vein: gemVein("Ruby Vein", "ruby", 70),

    pine_tree: site("Pine Tree", "pine_log", 1, "pine_log"),
    maple_tree: site("Maple Tree", "maple_log", 10, "pine_log"),
    oak_tree: site("Oak Tree", "oak_log", 25, "maple_log"),
    redwood_tree: site("Redwood Tree", "redwood_log", 45, "oak_log"),
    ash_tree: site("Ash Tree", "ash_log", 70, "redwood_log"),

    jute_patch: site("Jute Patch", "jute", 1, "jute"),
    hemp_patch: site("Hemp Patch", "hemp", 10, "jute"),
    flax_field: site("Flax Field", "flax", 25, "hemp"),
    silkworm_grove: site("Silkworm Grove", "silk", 45, "flax"),
    spider_nest: site("Spider Nest", "spider_silk", 70, "silk"),

    rabbit_burrow: site("Rabbit Burrow", "rabbit_hide", 1, "rabbit_hide"),
    deer_herd: site("Deer Herd", "deer_hide", 10, "rabbit_hide"),
    boar_den: site("Boar Den", "boar_hide", 25, "deer_hide"),
    wolf_pack: site("Wolf Pack", "wolf_hide", 45, "boar_hide"),
    bear_cave: site("Bear Cave", "bear_hide", 70, "wolf_hide"),
};
