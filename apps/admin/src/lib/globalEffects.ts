import {
    CATEGORIES, EFFECT_IDS, EFFECTS, GLOBAL_EFFECT_DURATION_HOURS, GLOBAL_EFFECT_MAX_PERCENT, MAX_CYCLE_SPEED_BOOST,
    type CategoryId, type EffectId, type GlobalEffect, type GlobalEffectDurationHours,
} from "@idlerpg/shared";

export const EFFECT_DURATION_LABELS: Record<GlobalEffectDurationHours, string> = {
    1: "1 hour",
    6: "6 hours",
    12: "12 hours",
    24: "1 day",
    72: "3 days",
    168: "7 days",
};

export const EFFECT_DURATION_OPTIONS = GLOBAL_EFFECT_DURATION_HOURS.map((hours) => ({ value: hours, label: EFFECT_DURATION_LABELS[hours] }));

export const parseEffectDuration = (raw: string): GlobalEffectDurationHours =>
    GLOBAL_EFFECT_DURATION_HOURS.find((hours) => String(hours) === raw) ?? GLOBAL_EFFECT_DURATION_HOURS[0];

export const EFFECT_OPTIONS = EFFECT_IDS.map((id) => ({ value: id, label: EFFECTS[id].name }));

export const parseEffectId = (raw: string): EffectId => EFFECT_IDS.find((id) => id === raw) ?? EFFECT_IDS[0];

export const CATEGORY_OPTIONS = (Object.keys(CATEGORIES) as CategoryId[]).map((id) => ({ value: id, label: CATEGORIES[id].name }));

export const parseCategoryId = (raw: string): CategoryId | null =>
    CATEGORY_OPTIONS.find((option) => option.value === raw)?.value ?? null;

export const maxPercentFor = (effectId: EffectId) =>
    effectId === "cycle_boost" ? MAX_CYCLE_SPEED_BOOST * 100 : GLOBAL_EFFECT_MAX_PERCENT;

export const skillLabel = (categoryId: string | null) =>
    categoryId ? (CATEGORIES[categoryId as CategoryId]?.name ?? categoryId) : "All skills";

export const isEffectActive = (effect: GlobalEffect, now = Date.now()) => new Date(effect.startsAt).getTime() <= now;
