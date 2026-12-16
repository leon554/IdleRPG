import { ECONOMY_RANGE_DAYS, ITEM_MARKET_SORTS, type EconomyRangeDays } from "@idlerpg/shared";
import type { Schema, Validator } from "../../validation/validate.js";
import { oneOf, optional, str } from "../../validation/typeValidation.js";

const rangeDays: Validator<EconomyRangeDays> = (v) => {
    const n = typeof v === "string" && /^\d{1,3}$/.test(v) ? Number(v) : NaN;
    return (ECONOMY_RANGE_DAYS as readonly number[]).includes(n) ? (n as EconomyRangeDays) : undefined;
};

export const overviewSchema = {
    days: rangeDays,
} satisfies Schema;

export const itemListSchema = {
    days: rangeDays,
    sort: optional(oneOf(...ITEM_MARKET_SORTS)),
    search: optional(str({ maxLength: 64 })),
} satisfies Schema;

export const itemDetailSchema = {
    days: rangeDays,
    itemKind: oneOf("resource", "equipment"),
    itemId: str({ minLength: 1, maxLength: 64 }),
    rarityId: str({ minLength: 1, maxLength: 64 }),
} satisfies Schema;
