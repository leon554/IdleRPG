import type { ActionId } from "./actions.js";
import type { RarityId } from "./rarities.js";

const REQUIREMENT_GROWTH = 1.4;
const REFERENCE_ACTION: ActionId = "careful_strike";

export const BALANCE = {
    requirements: { progress: 100, quality: 50, yield: 100, growth: REQUIREMENT_GROWTH },
    gear: {
        referenceAction: REFERENCE_ACTION,
        setStrength: {
            common: 0.18,
            uncommon: 0.23,
            rare: 0.32,
            epic: 0.48,
            legendary: 1 / REQUIREMENT_GROWTH,
            mythical: 1,
        } satisfies Record<RarityId, number>,
        spareActions: 1,
        gatheringPointsPerTier: 5,
        gatheringPointsRarityBonus: 0.2,
    },
    resourceVendorPrice: (tier: number) => tier + 1,
    toolVendorPrice: (tier: number) => tier * 3,
};

export const tierRequirements = (tier: number) => {
    const { progress, quality, yield: yieldBase, growth } = BALANCE.requirements;
    const scale = growth ** (tier - 1);
    return {
        progressRequirement: Math.round(progress * scale),
        qualityRequirement: Math.round(quality * scale),
        yieldRequirement: Math.round(yieldBase * scale),
    };
};
