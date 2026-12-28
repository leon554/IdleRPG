import type { CategoryStats, Equipment, EquippedSlot, Rarity, Slot } from "../../index.js";
import { BASE_CATEGORY_STATS } from "../categories.js";
import { RARITY_LIST } from "../rarities.js";
import { equipmentEffect } from "./index.js";
import { equipmentFitsSlot } from "./slots.js";

type Gear = { equipment: Equipment; rarity: Rarity; stats: CategoryStats | null };

export const gearScore = ({ stats }: Pick<Gear, "stats">): number =>
    stats === null
        ? 0
        : stats.progress / BASE_CATEGORY_STATS.baseProgress +
          stats.quality / BASE_CATEGORY_STATS.baseQuality +
          stats.yield / BASE_CATEGORY_STATS.baseYield +
          stats.gatheringPoints / BASE_CATEGORY_STATS.baseGatheringPoints;

const gearEffect = ({ equipment, rarity }: Gear) => equipmentEffect(equipment.id, rarity.id);

const effectStrength = (gear: Gear) => gearEffect(gear)?.strength ?? 0;

const tierThenRarity = ({ equipment, rarity }: Gear) => equipment.tier * RARITY_LIST.length + rarity.tier;

const highestAbove = <T extends Gear>(candidates: T[], score: (gear: Gear) => number, worn: Gear | null): T | null => {
    const [best] = [...candidates].sort((a, b) => score(b) - score(a));
    if (!best) return null;
    return worn === null || score(best) > score(worn) ? best : null;
};

const bestRing = <T extends Gear>(rings: T[], worn: Gear | null): T | null => {
    if (worn === null) return highestAbove(rings, tierThenRarity, null);

    const sameEffect = rings.filter((ring) => gearEffect(ring)?.id === gearEffect(worn)?.id);
    return highestAbove(sameEffect, effectStrength, worn);
};

export const bestGearForSlot = <T extends Gear>({ slot, equipped }: EquippedSlot, owned: T[], level: number): T | null => {
    const wearable = owned.filter((gear) =>
        gear.stats !== null && level >= gear.equipment.levelRequirement && equipmentFitsSlot(gear.equipment, slot));

    return slot.equipmentTypeId === "jewelry"
        ? bestRing(wearable, equipped)
        : highestAbove(wearable, gearScore, equipped);
};

export const bestGearChanges = <T extends Gear>(slots: EquippedSlot[], owned: T[], level: number): { slot: Slot; gear: T }[] =>
    slots.flatMap((equippedSlot) => {
        const gear = bestGearForSlot(equippedSlot, owned, level);
        return gear ? [{ slot: equippedSlot.slot, gear }] : [];
    });
