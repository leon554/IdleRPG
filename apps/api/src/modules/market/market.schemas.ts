import type { Schema } from "../../validation/validate.js";
import { int, nullable, oneOf, optional, str } from "../../validation/typeValidation.js";

// Body of POST /market/listings (a MarketOrder). Exactly one of equipmentId / resourceId should be set:
// the service checks that. Either may be null or left out.
export const createListingSchema = {
    orderType: oneOf("buy", "sell"),
    equipmentId: optional(nullable(str())),
    resourceId: optional(nullable(str())),
    rarityId: str(),
    quantity: int(1, Number.MAX_SAFE_INTEGER),
    unitPrice: int(1, Number.MAX_SAFE_INTEGER),
} satisfies Schema;
