import { tierRequirements } from "./balance.js";
import type { CategoryId } from "./categories.js";
import { armourEntries, armourName, CLOTH_ARMOUR, LEATHER_ARMOUR, type ArmourLine, type ArmourPiece } from "./equipment/armour.js";
import type { EquipmentId } from "./equipment/index.js";
import { toolEntries, toolName, type ToolKindDef } from "./equipment/tools.js";
import { RESOURCES, type ResourceId } from "./resources.js";
import { materialInputs, TIERS, type Material, type MaterialAmounts, type Tier } from "./tiers.js";
import type { RecipeDef, RecipeOutput } from "./types.js";

const recipe = (
    name: string,
    category: CategoryId,
    output: RecipeOutput,
    outputQuantity: number,
    levelRequirement: number,
    tier: number,
    inputs: Partial<Record<ResourceId, number>>,
): RecipeDef => {
    const { progressRequirement, qualityRequirement } = tierRequirements(tier);
    return { name, category, output, outputQuantity, levelRequirement, progressRequirement, qualityRequirement, inputs };
};

const processing = (
    output: Material,
    category: CategoryId,
    inputs: MaterialAmounts,
    levelRequirement = (tier: Tier) => tier.levelRequirement,
): Record<string, RecipeDef> =>
    Object.fromEntries(TIERS.map((tier) => {
        const id = tier.materials[output];
        const def = recipe(RESOURCES[id].itemName, category, { resource: id }, 1, levelRequirement(tier), tier.tier, materialInputs(tier, inputs));
        return [id, def];
    }));

const charcoal = (): Record<string, RecipeDef> =>
    Object.fromEntries(TIERS.map((tier) => {
        const log = tier.materials.log;
        const name = RESOURCES[log].itemName.replace("Log", "Coal");
        const def = recipe(name, "smithing", { resource: "coal" }, tier.tier, tier.gatheringLevelRequirement, tier.tier, { [log]: 1 });
        return [log.replace("_log", "_coal"), def];
    }));

const armourRecipe = (id: EquipmentId, piece: ArmourPiece, tier: Tier, line: ArmourLine) =>
    recipe(armourName(line, piece, tier), line.craftedIn, { equipment: id }, 1, tier.levelRequirement, tier.tier, materialInputs(tier, piece.cost));

const toolRecipe = (id: EquipmentId, kind: ToolKindDef, tier: Tier) =>
    recipe(toolName(kind, tier), "tooling", { equipment: id }, 1, tier.levelRequirement, tier.tier, materialInputs(tier, kind.recipe));

export const RECIPES = {
    ...processing("bar", "smithing", { ore: 2, coal: 1 }),
    ...processing("cloth", "tailoring", { fibre: 2 }),
    ...armourEntries(CLOTH_ARMOUR, armourRecipe),
    ...processing("leather", "leatherworking", { hide: 2 }),
    ...armourEntries(LEATHER_ARMOUR, armourRecipe),
    ...charcoal(),
    ...processing("planks", "woodworking", { log: 2 }, (tier) => tier.gatheringLevelRequirement),
    ...toolEntries(toolRecipe),
} satisfies Record<string, RecipeDef>;
