import type { ResourceId } from "./resources.js";
import type { GatheringGroupDef } from "./types.js";

const SIDE_DROP_CHANCE = 0.1;
const COAL_DROP_CHANCE = 0.1;

const group = (
    name: string,
    mainResource: ResourceId,
    levelRequirement: number,
    sideDrop: ResourceId,
    extra: GatheringGroupDef["secondary"] = {},
): GatheringGroupDef => ({ name, mainResource, levelRequirement, xpRequirement: 0, secondary: { [sideDrop]: SIDE_DROP_CHANCE, ...extra } });

const vein = (name: string, mainResource: ResourceId, levelRequirement: number, sideDrop: ResourceId) =>
    group(name, mainResource, levelRequirement, sideDrop, { coal: COAL_DROP_CHANCE });

export const GATHERING_GROUPS = {
    iron_vein: vein("Iron Vein", "iron", 1, "iron"),
    cobalt_vein: vein("Cobalt Vein", "cobalt", 10, "iron"),
    obsidian_vein: vein("Obsidian Vein", "obsidian", 25, "cobalt"),
    rhodonite_vein: vein("Rhodonite Vein", "rhodonite", 45, "obsidian"),
    magmite_vein: vein("Magmite Vein", "magmite", 70, "rhodonite"),

    pine_tree: group("Pine Tree", "pine_log", 1, "pine_log"),
    maple_tree: group("Maple Tree", "maple_log", 10, "pine_log"),
    oak_tree: group("Oak Tree", "oak_log", 25, "maple_log"),
    redwood_tree: group("Redwood Tree", "redwood_log", 45, "oak_log"),
    ash_tree: group("Ash Tree", "ash_log", 70, "redwood_log"),

    jute_patch: group("Jute Patch", "jute", 1, "jute"),
    hemp_patch: group("Hemp Patch", "hemp", 10, "jute"),
    flax_field: group("Flax Field", "flax", 25, "hemp"),
    silkworm_grove: group("Silkworm Grove", "silk", 45, "flax"),
    spider_nest: group("Spider Nest", "spider_silk", 70, "silk"),

    rabbit_burrow: group("Rabbit Burrow", "rabbit_hide", 1, "rabbit_hide"),
    deer_herd: group("Deer Herd", "deer_hide", 10, "rabbit_hide"),
    boar_den: group("Boar Den", "boar_hide", 25, "deer_hide"),
    wolf_pack: group("Wolf Pack", "wolf_hide", 45, "boar_hide"),
    bear_cave: group("Bear Cave", "bear_hide", 70, "wolf_hide"),
};
