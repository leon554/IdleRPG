import { CATEGORIES, UNEQUIP_GROUPS, type CategoryId } from "@idlerpg/shared";
import type { Schema } from "../../validation/validate.js";
import { oneOf, str } from "../../validation/typeValidation.js";

const categoryId = oneOf(...(Object.keys(CATEGORIES) as CategoryId[]));

export const equipSchema = {
    slotId: str(),
    equipmentId: str(),
    rarityId: str(),
} satisfies Schema;

export const equipBestSchema = {
    categoryId,
} satisfies Schema;

export const unequipSchema = {
    slotId: str(),
} satisfies Schema;

export const unequipGroupSchema = {
    categoryId,
    group: oneOf(...UNEQUIP_GROUPS),
} satisfies Schema;
