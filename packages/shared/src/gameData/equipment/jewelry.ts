import { BALANCE } from "../balance.js";
import type { CategoryId } from "../categories.js";
import type { EffectId } from "../effects.js";
import { RARITY_LIST, type RarityId } from "../rarities.js";
import { RESOURCES } from "../resources.js";
import { TIERS, type MaterialAmounts, type MaterialId, type Tier } from "../tiers.js";
import type { EquipmentDef, EquipmentStatsDef } from "../types.js";
import type { EquipmentTypeId } from "./slots.js";

const ANY_CATEGORY: CategoryId[] = [];

export const RING_RECIPE: MaterialAmounts = { bar: 1, cut_gem: 1 };
const RING_EFFECT_PER_TIER: Record<RingId, {effectId: EffectId, strengths: number[]}> = {
    quartz_ring: {
        effectId: "yield_boost",
        strengths: [0.005, 0.006, 0.01, 0.015, 0.02, 0.10],
    },
    tanzanite_ring: {
        effectId: "secondary_drop_boost",
        strengths: [0.01, 0.02, 0.03, 0.04, 0.06, 0.1],
    },
    amethyst_ring: {
        effectId: "cycle_boost",
        strengths: [0.02, 0.03, 0.04, 0.05, 0.1, 0.2],
    },
    kunzite_ring: {
        effectId: "xp_boost",
        strengths: [0.01, 0.015, 0.02, 0.03, 0.05, 0.15],
    },
    ruby_ring: {
        effectId: "yield_boost",
        strengths: [0.01, 0.02, 0.03, 0.04, 0.1, 0.20],
    }

}

type RingId = `${MaterialId<"gem">}_ring`;

export const ringEntries = <T>(build: (id: RingId, tier: Tier) => T): Record<RingId, T> =>
    Object.fromEntries(
        TIERS.map((tier) => {
            const id: RingId = `${tier.materials.gem}_ring`;
            return [id, build(id, tier)];
        }),
    ) as Record<RingId, T>;

export const ringName = (tier: Tier) => `${RESOURCES[tier.materials.gem].itemName} Ring`;

const ringStats = (ringId: RingId): Record<RarityId, EquipmentStatsDef> => {
    return Object.fromEntries(
        RARITY_LIST.map(({ id, tier: rarityTier }) => {
            const stats: EquipmentStatsDef = {
                progress: 0,
                quality: 0,
                yield: 0,
                gatheringPoints: 0,
                effectType: RING_EFFECT_PER_TIER[ringId].effectId,
                effectStregth: RING_EFFECT_PER_TIER[ringId].strengths[rarityTier-1]
            }
            return [id, stats];
        }),
    ) as Record<RarityId, EquipmentStatsDef>;
}

export const gear = (
    id: RingId,
    name: string,
    categories: CategoryId[],
    type: EquipmentTypeId,
    tier: number,
    levelRequirement: number,
): EquipmentDef => ({
    name,
    categories,
    type,
    tier,
    levelRequirement,
    vendorPrice: BALANCE.toolVendorPrice(tier),
    stats: ringStats(id),
});

export const ringGear = (id: RingId, tier: Tier) =>
    gear(id, ringName(tier), ANY_CATEGORY, "jewelry", tier.tier, tier.levelRequirement);
