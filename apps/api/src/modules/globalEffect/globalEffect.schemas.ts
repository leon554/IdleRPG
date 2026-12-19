import { CATEGORIES, EFFECT_IDS, GLOBAL_EFFECT_DURATION_HOURS, GLOBAL_EFFECT_MAX_PERCENT, type CategoryId, type GlobalEffectDurationHours } from "@idlerpg/shared";
import type { Schema, Validator } from "../../validation/validate.js";
import { int, isoDate, nullable, oneOf, str, STRING_PATTERNS } from "../../validation/typeValidation.js";

const durationHours: Validator<GlobalEffectDurationHours> = (v) =>
    (GLOBAL_EFFECT_DURATION_HOURS as readonly unknown[]).includes(v) ? (v as GlobalEffectDurationHours) : undefined;

const categoryId = oneOf(...(Object.keys(CATEGORIES) as CategoryId[]));

export const createGlobalEffectSchema = {
    effectId: oneOf(...EFFECT_IDS),
    percent: int(1, GLOBAL_EFFECT_MAX_PERCENT),
    categoryId: nullable(categoryId),
    startsAt: nullable(isoDate),
    durationHours,
} satisfies Schema;

export const deleteGlobalEffectSchema = {
    id: str({ pattern: STRING_PATTERNS.UUID_REGEX }),
} satisfies Schema;
