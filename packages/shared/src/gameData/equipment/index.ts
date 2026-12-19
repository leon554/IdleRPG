import type { EquipmentDef } from "../types.js";
import { equipmentFitsSlot } from "./slots.js";
import { armourEntries, armourGear, CLOTH_ARMOUR, LEATHER_ARMOUR } from "./armour.js";
import { ringEntries, ringGear } from "./jewelry.js";
import { toolEntries, toolGear } from "./tools.js";

export const EQUIPMENT = {
    ...toolEntries(toolGear),
    ...armourEntries(CLOTH_ARMOUR, armourGear),
    ...armourEntries(LEATHER_ARMOUR, armourGear),
    ...ringEntries(ringGear),
} satisfies Record<string, EquipmentDef>;

export type EquipmentId = keyof typeof EQUIPMENT;

export const equipmentForSlot = (slot: { equipmentTypeId: string; categoryId: string }): EquipmentId[] =>
    (Object.entries(EQUIPMENT) as [EquipmentId, EquipmentDef][])
        .filter(([, def]) => equipmentFitsSlot({ typeId: def.type, categoryIds: def.categories }, slot))
        .sort(([, a], [, b]) => a.tier - b.tier)
        .map(([id]) => id);
