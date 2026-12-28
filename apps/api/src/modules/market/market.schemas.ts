import type { Schema } from "../../validation/validate.js";
import { commaSeparated, int, nullable, obj, oneOf, optional, str, STRING_PATTERNS } from "../../validation/typeValidation.js";
import { CATEGORIES, ITEM_KINDS, PRICE_RANGES, type CategoryId, type ItemKindId } from "@idlerpg/shared";

export const createListingSchema = {
    orderType: oneOf("buy", "sell"),
    equipmentId: optional(nullable(str())),
    resourceId: optional(nullable(str())),
    rarityId: str(),
    quantity: int(1, Number.MAX_SAFE_INTEGER),
    unitPrice: int(1, Number.MAX_SAFE_INTEGER),
    targetUsername: optional(nullable(str({ maxLength: 50 }))),
} satisfies Schema;


export const cancelListingSchema = {
    listingId: str(),
} satisfies Schema;

export const itemQuerySchema = {
    equipmentId: optional(str({ maxLength: 64 })),
    resourceId: optional(str({ maxLength: 64 })),
    rarityId: str({ maxLength: 64 }),
} satisfies Schema;

export const priceHistorySchema = {
    ...itemQuerySchema,
    range: oneOf(...PRICE_RANGES),
} satisfies Schema;

const ITEM_KIND_IDS = Object.keys(ITEM_KINDS) as ItemKindId[];
const SKILL_IDS = Object.keys(CATEGORIES) as CategoryId[];

export const playerTradesSchema = {
    search: optional(str({ maxLength: 64 })),
    kinds: optional(commaSeparated(oneOf(...ITEM_KIND_IDS), 1, ITEM_KIND_IDS.length)),
    skills: optional(commaSeparated(oneOf(...SKILL_IDS), 1, SKILL_IDS.length)),
    cursor: optional(str({ pattern: STRING_PATTERNS.UUID_REGEX })),
} satisfies Schema;

export const fillListingSchema = {
    listingId: str(),
    amount: int(1, Number.MAX_SAFE_INTEGER),
} satisfies Schema;

const swapItemSchema = {
    resourceId: str({ maxLength: 64 }),
    rarityId: str({ maxLength: 64 }),
} satisfies Schema;

export const swapSchema = {
    from: obj(swapItemSchema),
    to: obj(swapItemSchema),
    amount: int(1, Number.MAX_SAFE_INTEGER),
    minOutput: int(1, Number.MAX_SAFE_INTEGER),
} satisfies Schema;
