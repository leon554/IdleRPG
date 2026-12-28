import { CATEGORIES, type CategoryId } from "../categories.js";
import type { SlotDef } from "../types.js";

export const EQUIPMENT_TYPES = {
    pickaxe: { name: "Pickaxe" },
    axe: { name: "Axe" },
    sickle: { name: "Sickle" },
    spear: { name: "Spear" },
    hammer: { name: "Hammer" },
    saw: { name: "Saw" },
    needle: { name: "Needle" },
    leatherKnife: { name: "Leather Knife" },
    lantern: { name: "Lantern" },
    logHook: { name: "Log Hook" },
    shears: { name: "Shears" },
    skinningKnife: { name: "Skinning Knife" },
    tongs: { name: "Tongs" },
    chisel: { name: "Chisel" },
    file: { name: "File" },
    thimble: { name: "Thimble" },
    awl: { name: "Awl" },
    head: { name: "Head" },
    torso: { name: "Torso" },
    legs: { name: "Legs" },
    hands: { name: "Hands" },
    feet: { name: "Feet" },
    jewelry: { name: "Jewelry" },
};

export type EquipmentTypeId = keyof typeof EQUIPMENT_TYPES;

export const MAIN_HAND_TYPES = {
    mining: "pickaxe",
    logging: "axe",
    foraging: "sickle",
    hunting: "spear",
    smithing: "hammer",
    woodworking: "saw",
    tooling: "hammer",
    tailoring: "needle",
    leatherworking: "leatherKnife",
    jewelcrafting: "hammer",
} satisfies Record<CategoryId, EquipmentTypeId>;

export const SECOND_HAND_TYPES = {
    mining: "lantern",
    logging: "logHook",
    foraging: "shears",
    hunting: "skinningKnife",
    smithing: "tongs",
    woodworking: "chisel",
    tooling: "file",
    tailoring: "thimble",
    leatherworking: "awl",
    jewelcrafting: "file",
} satisfies Record<CategoryId, EquipmentTypeId>;

export const SLOT_LAYOUT = [
    { key: "main_hand", name: "Main Hand", type: "main_hand", group: "tools" },
    { key: "off_hand", name: "Second Hand", type: "off_hand", group: "tools" },
    { key: "head", name: "Head", type: "head", group: "clothes" },
    { key: "torso", name: "Torso", type: "torso", group: "clothes" },
    { key: "legs", name: "Legs", type: "legs", group: "clothes" },
    { key: "hands", name: "Hands", type: "hands", group: "clothes" },
    { key: "feet", name: "Feet", type: "feet", group: "clothes" },
    { key: "jewelry_1", name: "Jewelry", type: "jewelry", group: "jewelry" },
] as const;

export type SlotId = `${CategoryId}_${(typeof SLOT_LAYOUT)[number]["key"]}`;

export const UNEQUIP_GROUPS = ["all", "clothes", "tools"] as const;

export type UnequipGroup = (typeof UNEQUIP_GROUPS)[number];

export const slotIdsInGroup = (categoryId: string, group: UnequipGroup): string[] =>
    SLOT_LAYOUT
        .filter((slot) => group === "all" || slot.group === group)
        .map((slot) => `${categoryId}_${slot.key}`);

const slotEquipmentType = (category: CategoryId, slotType: (typeof SLOT_LAYOUT)[number]["type"]): EquipmentTypeId => {
    if (slotType === "main_hand") return MAIN_HAND_TYPES[category];
    if (slotType === "off_hand") return SECOND_HAND_TYPES[category];
    return slotType;
};

export const SLOTS = Object.fromEntries(
    (Object.keys(CATEGORIES) as CategoryId[]).flatMap((category) =>
        SLOT_LAYOUT.map((slot, i): [SlotId, SlotDef] => [`${category}_${slot.key}`, {
            category,
            name: slot.name,
            equipmentType: slotEquipmentType(category, slot.type),
            sortOrder: i,
        }]),
    ),
) as Record<SlotId, SlotDef>;

export const equipmentFitsCategory = (categoryIds: readonly string[], categoryId: string): boolean =>
    categoryIds.length === 0 || categoryIds.includes(categoryId);

type SlotFitItem = { typeId: string; categoryIds: readonly string[] };
type SlotFitTarget = { equipmentTypeId: string; categoryId: string };

export const equipmentFitsSlot = (item: SlotFitItem, slot: SlotFitTarget): boolean =>
    item.typeId === slot.equipmentTypeId && equipmentFitsCategory(item.categoryIds, slot.categoryId);
