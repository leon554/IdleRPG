import { BAN_DURATION_HOURS } from "@idlerpg/shared";
import type { Schema, Validator } from "../../validation/validate.js";
import { nullable, optional, str, STRING_PATTERNS } from "../../validation/typeValidation.js";

const pageNumber: Validator<number> = (v) => {
    if (typeof v !== "string" || !/^\d{1,6}$/.test(v)) return undefined;
    const n = Number(v);
    return n >= 1 ? n : undefined;
};

const banDuration: Validator<(typeof BAN_DURATION_HOURS)[number]> = (v) =>
    (BAN_DURATION_HOURS as readonly unknown[]).includes(v) ? (v as (typeof BAN_DURATION_HOURS)[number]) : undefined;

const userId = str({ pattern: STRING_PATTERNS.UUID_REGEX });

export const userSearchSchema = {
    search: optional(str({ maxLength: 254 })),
    page: optional(pageNumber),
} satisfies Schema;

export const userDetailSchema = {
    userId,
} satisfies Schema;

export const banUserSchema = {
    userId,
    reason: str({ minLength: 3, maxLength: 500 }),
    durationHours: nullable(banDuration),
} satisfies Schema;

export const unbanUserSchema = {
    userId,
} satisfies Schema;
