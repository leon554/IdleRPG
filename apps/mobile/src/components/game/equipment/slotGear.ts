import { equipmentEffect, EQUIPMENT_TYPES, type CategoryStats, type EffectStrength, type EquipmentStack, type EquipmentTypeId, type EquippedItem, type Slot } from "@idlerpg/shared";
import { GameDataUtil } from "@/util/game-data-util";

export type Gear = { stats: CategoryStats; effect: EffectStrength | null };

const NO_GEAR: Gear = { stats: { progress: 0, quality: 0, yield: 0, gatheringPoints: 0 }, effect: null };

export const slotLabel = (slot: Slot) => EQUIPMENT_TYPES[slot.equipmentTypeId as EquipmentTypeId]?.name ?? slot.name;

export const equippedGear = (equipped: EquippedItem | null): Gear =>
    equipped ? { stats: equipped.stats, effect: equipmentEffect(equipped.equipment.id, equipped.rarity.id) } : NO_GEAR;

export const equipBlockedReason = (stack: EquipmentStack, slot: Slot, level: number): string | null => {
    if (!stack.stats) return "Can't be equipped at this rarity";
    if (level < stack.equipment.levelRequirement) {
        return `Requires ${GameDataUtil.categoryName(slot.categoryId)} Lv ${stack.equipment.levelRequirement}`;
    }
    return null;
};
