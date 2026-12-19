import { ACTIONS } from "../actions.js";
import { BALANCE, tierRequirements } from "../balance.js";
import { BASE_CATEGORY_STATS, type CategoryId } from "../categories.js";
import { RARITY_LIST, type RarityId } from "../rarities.js";
import type { EquipmentDef, EquipmentStatsDef } from "../types.js";
import type { EquipmentTypeId } from "./slots.js";

export const GEAR_WEIGHTS = {
    mainHand: 1,
    secondHand: 0.5,
    head: 0.5,
    torso: 1,
    legs: 1,
    hands: 0.5,
    feet: 0.5,
    jewelry: 0.5,
};

export type GearWeight = keyof typeof GEAR_WEIGHTS;

const FULL_SET_WEIGHT = Object.values(GEAR_WEIGHTS).reduce((sum, weight) => sum + weight, 0);

const ceilToTenth = (n: number) => Math.ceil(n * 10 - 1e-9) / 10;

const statNeededForSet = (strength: number, requirement: number, multiplier: number, base: number) =>
    Math.max(0, (strength * requirement) / multiplier - base);

const gearStats = (tier: number, weight: GearWeight): Record<RarityId, EquipmentStatsDef> => {
    const { progressRequirement, qualityRequirement, yieldRequirement } = tierRequirements(tier);
    const { referenceAction, setStrength, spareActions, gatheringPointsPerTier, gatheringPointsRarityBonus } = BALANCE.gear;
    const action = ACTIONS[referenceAction];
    const share = GEAR_WEIGHTS[weight] / FULL_SET_WEIGHT;

    return Object.fromEntries(
        RARITY_LIST.map(({ id, tier: rarityTier }) => {
            const strength = setStrength[id];
            const actionsToMax = Math.ceil(1 / strength - 1e-9);
            const setGatheringPoints = Math.max(
                (actionsToMax + spareActions) * action.gatheringPointCost - BASE_CATEGORY_STATS.baseGatheringPoints,
                gatheringPointsPerTier * tier * (1 + gatheringPointsRarityBonus * (rarityTier - 1)) * FULL_SET_WEIGHT,
            );
            const setStats = {
                progress: statNeededForSet(strength, progressRequirement, action.progressMultiplier, BASE_CATEGORY_STATS.baseProgress),
                quality: statNeededForSet(strength, qualityRequirement, action.qualityMultiplier, BASE_CATEGORY_STATS.baseQuality),
                yield: statNeededForSet(strength, yieldRequirement, action.yieldMultiplier, BASE_CATEGORY_STATS.baseYield),
                gatheringPoints: setGatheringPoints,
            };
            return [id, {
                progress: ceilToTenth(setStats.progress * share),
                quality: ceilToTenth(setStats.quality * share),
                yield: ceilToTenth(setStats.yield * share),
                gatheringPoints: ceilToTenth(setStats.gatheringPoints * share),
            }];
        }),
    ) as Record<RarityId, EquipmentStatsDef>;
};


export const gear = (
    name: string,
    categories: CategoryId[],
    type: EquipmentTypeId,
    tier: number,
    levelRequirement: number,
    weight: GearWeight,
): EquipmentDef => ({
    name,
    categories,
    type,
    tier,
    levelRequirement,
    vendorPrice: BALANCE.toolVendorPrice(tier),
    stats: gearStats(tier, weight),
});
