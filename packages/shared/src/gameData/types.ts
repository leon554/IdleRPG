import type { CategoryId } from "./categories.js";
import type { EffectId } from "./effects.js";
import type { EquipmentId } from "./equipment/index.js";
import type { EquipmentTypeId } from "./equipment/slots.js";
import type { RarityId } from "./rarities.js";
import type { ResourceId } from "./resources.js";

export type RarityDef = {
    name: string;
    tier: number;
    color: string;
    odds: number;
};

export type CategoryDef = {
    name: string;
    type: "gathering" | "crafting";
    xpRate: number;
    baseProgress: number;
    baseQuality: number;
    baseYield: number;
    baseGatheringPoints: number;
};

export type ActionDef = {
    name: string;
    yieldMultiplier: number;
    qualityMultiplier: number;
    progressMultiplier: number;
    gatheringPointCost: number;
    delaySeconds: number;
};

export type ResourceDef = {
    category: CategoryId;
    itemName: string;
    tier: number;
    progressRequirement: number;
    qualityRequirement: number;
    yieldRequirement: number;
    vendorPrice: number;
};

export type GatheringGroupDef = {
    mainResource: ResourceId;
    name: string;
    levelRequirement: number;
    xpRequirement: number;
    secondary: Partial<Record<ResourceId, number>>;
};

export type SlotDef = {
    category: CategoryId;
    equipmentType: EquipmentTypeId;
    name: string;
    sortOrder: number;
};

export type EquipmentStatsDef = {
    progress: number;
    quality: number;
    yield: number;
    gatheringPoints: number;
    effectType?: EffectId,
    effectStregth?: number
};

export type EquipmentDef = {
    name: string;
    categories: CategoryId[];
    type: EquipmentTypeId;
    tier: number;
    levelRequirement: number;
    vendorPrice: number;
    stats: Partial<Record<RarityId, EquipmentStatsDef>>;
};

export type RecipeOutput = { resource: ResourceId } | { equipment: EquipmentId };

export type RecipeDef = {
    name: string;
    category: CategoryId;
    output: RecipeOutput;
    outputQuantity: number;
    levelRequirement: number;
    tier: number;
    progressRequirement: number;
    qualityRequirement: number;
    inputs: Partial<Record<ResourceId, number>>;
};

export type Lottery = {
    id: string
    houseFee: number,
    drawTime: Date,
    maxUserTickets: number,
    winnerId?: string,
    ticketPrice: number,
    winningAmount?: number
}

export type LotteryEntry = {
    lotteryId: string
    userId: string
    tickets: number
}