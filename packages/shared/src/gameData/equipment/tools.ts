import type { CategoryId } from "../categories.js";
import { RESOURCES } from "../resources.js";
import { TIERS, type MaterialAmounts, type MaterialId, type Tier } from "../tiers.js";
import { gear } from "./gear.js";
import type { EquipmentTypeId } from "./slots.js";

export type ToolKindDef = {
    name: string;
    type: EquipmentTypeId;
    categories: CategoryId[];
    hand: "mainHand" | "secondHand";
    recipe: MaterialAmounts;
};

const TOOL_KINDS = {
    pickaxe: { name: "Pickaxe", type: "pickaxe", categories: ["mining"], hand: "mainHand", recipe: { bar: 2, planks: 2 } },
    axe: { name: "Axe", type: "axe", categories: ["logging"], hand: "mainHand", recipe: { bar: 2, planks: 2 } },
    sickle: { name: "Sickle", type: "sickle", categories: ["foraging"], hand: "mainHand", recipe: { bar: 2, planks: 1 } },
    spear: { name: "Spear", type: "spear", categories: ["hunting"], hand: "mainHand", recipe: { bar: 1, planks: 3 } },
    hammer: { name: "Hammer", type: "hammer", categories: ["smithing", "tooling", "jewelcrafting"], hand: "mainHand", recipe: { bar: 3, planks: 1 } },
    saw: { name: "Saw", type: "saw", categories: ["woodworking"], hand: "mainHand", recipe: { bar: 2, planks: 1 } },
    needle: { name: "Needle", type: "needle", categories: ["tailoring"], hand: "mainHand", recipe: { bar: 1 } },
    leather_knife: { name: "Leather Knife", type: "leatherKnife", categories: ["leatherworking"], hand: "mainHand", recipe: { bar: 1, planks: 1, leather: 1 } },

    lantern: { name: "Lantern", type: "lantern", categories: ["mining"], hand: "secondHand", recipe: { bar: 1, coal: 1 } },
    log_hook: { name: "Log Hook", type: "logHook", categories: ["logging"], hand: "secondHand", recipe: { bar: 2, planks: 1 } },
    shears: { name: "Shears", type: "shears", categories: ["foraging"], hand: "secondHand", recipe: { bar: 2 } },
    skinning_knife: { name: "Skinning Knife", type: "skinningKnife", categories: ["hunting"], hand: "secondHand", recipe: { bar: 1, planks: 1 } },
    tongs: { name: "Tongs", type: "tongs", categories: ["smithing"], hand: "secondHand", recipe: { bar: 2 } },
    chisel: { name: "Chisel", type: "chisel", categories: ["woodworking"], hand: "secondHand", recipe: { bar: 1, planks: 1 } },
    file: { name: "File", type: "file", categories: ["tooling", "jewelcrafting"], hand: "secondHand", recipe: { bar: 2, planks: 1 } },
    thimble: { name: "Thimble", type: "thimble", categories: ["tailoring"], hand: "secondHand", recipe: { bar: 1 } },
    awl: { name: "Awl", type: "awl", categories: ["leatherworking"], hand: "secondHand", recipe: { bar: 1, planks: 1 } },
} satisfies Record<string, ToolKindDef>;

type ToolKindId = keyof typeof TOOL_KINDS;
type ToolId = `${MaterialId<"ore">}_${ToolKindId}`;

export const toolEntries = <T>(build: (id: ToolId, kind: ToolKindDef, tier: Tier) => T): Record<ToolId, T> =>
    Object.fromEntries(
        TIERS.flatMap((tier) =>
            (Object.keys(TOOL_KINDS) as ToolKindId[]).map((kindId) => {
                const id: ToolId = `${tier.materials.ore}_${kindId}`;
                return [id, build(id, TOOL_KINDS[kindId], tier)];
            }),
        ),
    ) as Record<ToolId, T>;

export const toolName = (kind: ToolKindDef, tier: Tier) => `${RESOURCES[tier.materials.ore].itemName} ${kind.name}`;

export const toolGear = (_id: ToolId, kind: ToolKindDef, tier: Tier) =>
    gear(toolName(kind, tier), kind.categories, kind.type, tier.tier, tier.levelRequirement, kind.hand);
