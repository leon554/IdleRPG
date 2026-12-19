import type { EquipmentDef } from "../types.js";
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
