import type { ActionDef } from "./types.js";

const ALL_ROUND_MULTIPLIER = 1.5;
const FOCUS_MULTIPLIER = 3;
const OFF_FOCUS_MULTIPLIER = 0.75;
const GATHERING_POINT_COST = 30;
const DELAY_SECONDS = 0.5;

const action = (name: string, progress: number, quality: number, yieldMultiplier: number): ActionDef => ({
    name,
    progressMultiplier: progress,
    qualityMultiplier: quality,
    yieldMultiplier,
    gatheringPointCost: GATHERING_POINT_COST,
    delaySeconds: DELAY_SECONDS,
});

export const ACTIONS = {
    careful_strike: action("Careful Strike", ALL_ROUND_MULTIPLIER, ALL_ROUND_MULTIPLIER, ALL_ROUND_MULTIPLIER),
    basic_strike: action("Power Strike", FOCUS_MULTIPLIER, OFF_FOCUS_MULTIPLIER, OFF_FOCUS_MULTIPLIER),
    precise_strike: action("Precise Strike", OFF_FOCUS_MULTIPLIER, FOCUS_MULTIPLIER, OFF_FOCUS_MULTIPLIER),
    bountiful_hit: action("Bountiful Hit", OFF_FOCUS_MULTIPLIER, OFF_FOCUS_MULTIPLIER, FOCUS_MULTIPLIER),
} satisfies Record<string, ActionDef>;

export type ActionId = keyof typeof ACTIONS;
