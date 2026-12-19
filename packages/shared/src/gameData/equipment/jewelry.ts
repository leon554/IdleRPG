import type { CategoryId } from "../categories.js";
import { RESOURCES } from "../resources.js";
import { TIERS, type MaterialAmounts, type MaterialId, type Tier } from "../tiers.js";
import { gear } from "./gear.js";

const ANY_CATEGORY: CategoryId[] = [];

export const RING_RECIPE: MaterialAmounts = { bar: 1, gem: 1 };

type RingId = `${MaterialId<"gem">}_ring`;

export const ringEntries = <T>(build: (id: RingId, tier: Tier) => T): Record<RingId, T> =>
    Object.fromEntries(
        TIERS.map((tier) => {
            const id: RingId = `${tier.materials.gem}_ring`;
            return [id, build(id, tier)];
        }),
    ) as Record<RingId, T>;

export const ringName = (tier: Tier) => `${RESOURCES[tier.materials.gem].itemName} Ring`;

export const ringGear = (_id: RingId, tier: Tier) =>
    gear(ringName(tier), ANY_CATEGORY, "jewelry", tier.tier, tier.levelRequirement, "jewelry");
