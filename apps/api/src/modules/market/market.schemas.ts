import type { Schema } from "../../validation/validate.js";
import { int, nullable, oneOf, optional, str } from "../../validation/typeValidation.js";

export const createListingSchema = {
    orderType: oneOf("buy", "sell"),
    equipmentId: optional(nullable(str())),
    resourceId: optional(nullable(str())),
    rarityId: str(),
    quantity: int(1, Number.MAX_SAFE_INTEGER),
    unitPrice: int(1, Number.MAX_SAFE_INTEGER),
} satisfies Schema;


export const cancelListingSchema = {
    listingId: str(),
} satisfies Schema;

export const fillListingSchema = {
    listingId: str(),
    amount: int(1, Number.MAX_SAFE_INTEGER),
} satisfies Schema;
