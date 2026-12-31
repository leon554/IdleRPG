import { tierRequirements } from "./balance.js";
import type { CategoryId } from "./categories.js";
import { armourEntries, armourName, CLOTH_ARMOUR, LEATHER_ARMOUR, type ArmourLine, type ArmourPiece } from "./equipment/armour.js";
import type { EquipmentId } from "./equipment/index.js";
import { RING_RECIPE, ringEntries, ringName } from "./equipment/jewelry.js";
import { toolEntries, toolName, type ToolKindDef } from "./equipment/tools.js";
import { RESOURCES, type ResourceId } from "./resources.js";
import { materialInputs, TIERS, type Material, type MaterialAmounts, type MaterialId, type Tier } from "./tiers.js";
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
    return { name, category, output, outputQuantity, levelRequirement, tier, progressRequirement, qualityRequirement, inputs };
};

type CharcoalId<Log> = Log extends `${infer Wood}_log` ? `${Wood}_coal` : never;

const processing = <M extends Material>(
    output: M,
    category: CategoryId,
    inputs: MaterialAmounts,
    levelRequirement = (tier: Tier) => tier.levelRequirement,
) =>
    Object.fromEntries(TIERS.map((tier) => {
        const id: ResourceId = tier.materials[output];
        const def = recipe(RESOURCES[id].itemName, category, { resource: id }, 1, levelRequirement(tier), tier.tier, materialInputs(tier, inputs));
        return [id, def];
    })) as Record<MaterialId<M>, RecipeDef>;

const charcoal = () =>
    Object.fromEntries(TIERS.map((tier) => {
        const log = tier.materials.log;
        const name = RESOURCES[log].itemName.replace("Log", "Coal");
        const def = recipe(name, "woodworking", { resource: "coal" }, tier.tier, tier.gatheringLevelRequirement, tier.tier, { [log]: 1 });
        return [log.replace("_log", "_coal"), def];
    })) as Record<CharcoalId<MaterialId<"log">>, RecipeDef>;

const armourRecipe = (id: EquipmentId, piece: ArmourPiece, tier: Tier, line: ArmourLine) =>
    recipe(armourName(line, piece, tier), line.craftedIn, { equipment: id }, 1, tier.levelRequirement, tier.tier, materialInputs(tier, piece.cost));

const toolRecipe = (id: EquipmentId, kind: ToolKindDef, tier: Tier) =>
    recipe(toolName(kind, tier), "tooling", { equipment: id }, 1, tier.levelRequirement, tier.tier, materialInputs(tier, kind.recipe));

const ringRecipe = (id: EquipmentId, tier: Tier) =>
    recipe(ringName(tier), "jewelcrafting", { equipment: id }, 1, tier.levelRequirement, tier.tier, materialInputs(tier, RING_RECIPE));

export const RECIPES = {
    ...charcoal(),
    ...processing("bar", "smithing", { ore: 2, coal: 1 }),
    ...processing("cloth", "tailoring", { fibre: 2 }),
    ...armourEntries(CLOTH_ARMOUR, armourRecipe),
    ...processing("leather", "leatherworking", { hide: 2 }),
    ...armourEntries(LEATHER_ARMOUR, armourRecipe),
    ...processing("planks", "woodworking", { log: 2 }, (tier) => tier.gatheringLevelRequirement),
    ...toolEntries(toolRecipe),
    ...processing("cut_gem", "jewelcrafting", { gem: 2 }),
    ...ringEntries(ringRecipe),
} satisfies Record<string, RecipeDef>;


export type RecipeId = keyof typeof RECIPES;