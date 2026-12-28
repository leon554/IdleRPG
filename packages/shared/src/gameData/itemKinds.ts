import type { CategoryId } from "./categories.js";
import { EQUIPMENT } from "./equipment/index.js";
import { equipmentFitsCategory, MAIN_HAND_TYPES, SECOND_HAND_TYPES, type EquipmentTypeId } from "./equipment/slots.js";
import { RESOURCES } from "./resources.js";
import type { EquipmentDef, ResourceDef } from "./types.js";

export type ItemRef = { type: "resource" | "equipment"; id: string };

export const ITEM_KINDS = {
    material: { name: "Materials" },
    tool: { name: "Tools" },
    armour: { name: "Armour" },
    jewelry: { name: "Jewelry" },
};

export type ItemKindId = keyof typeof ITEM_KINDS;

export type ItemFilters = {
    search: string;
    kinds: readonly ItemKindId[];
    skills: readonly CategoryId[];
};

const TOOL_TYPES: ReadonlySet<EquipmentTypeId> = new Set([...Object.values(MAIN_HAND_TYPES), ...Object.values(SECOND_HAND_TYPES)]);

const findResource = (id: string): ResourceDef | undefined => (RESOURCES as Record<string, ResourceDef>)[id];
const findEquipment = (id: string): EquipmentDef | undefined => (EQUIPMENT as Record<string, EquipmentDef>)[id];

const equipmentKind = (type: EquipmentTypeId): ItemKindId => {
    if (TOOL_TYPES.has(type)) return "tool";
    return type === "jewelry" ? "jewelry" : "armour";
};

export const itemKind = ({ type, id }: ItemRef): ItemKindId | null => {
    if (type === "resource") return findResource(id) ? "material" : null;
    const equipment = findEquipment(id);
    return equipment ? equipmentKind(equipment.type) : null;
};

export const itemFitsSkill = ({ type, id }: ItemRef, skill: CategoryId): boolean => {
    if (type === "resource") return findResource(id)?.category === skill;
    const equipment = findEquipment(id);
    return equipment !== undefined && equipmentFitsCategory(equipment.categories, skill);
};

const matchesSearch = (name: string, search: string) => name.toLowerCase().includes(search.trim().toLowerCase());

const matchesKinds = (item: ItemRef, kinds: ItemFilters["kinds"]) => {
    if (kinds.length === 0) return true;
    const kind = itemKind(item);
    return kind !== null && kinds.includes(kind);
};

const matchesSkills = (item: ItemRef, skills: ItemFilters["skills"]) =>
    skills.length === 0 || skills.some((skill) => itemFitsSkill(item, skill));

export const matchesItemFilters = (item: ItemRef & { name: string }, { search, kinds, skills }: ItemFilters): boolean =>
    matchesSearch(item.name, search) && matchesKinds(item, kinds) && matchesSkills(item, skills);
