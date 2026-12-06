import type { EquipmentDef } from "../types.js";
import { armourEntries, armourGear, CLOTH_ARMOUR, LEATHER_ARMOUR } from "./armour.js";
import { toolEntries, toolGear } from "./tools.js";

export const EQUIPMENT = {
    ...toolEntries(toolGear),
    ...armourEntries(CLOTH_ARMOUR, armourGear),
    ...armourEntries(LEATHER_ARMOUR, armourGear),
} satisfies Record<string, EquipmentDef>;

export type EquipmentId = keyof typeof EQUIPMENT;
