import type { ActionDef } from "./types.js";

export const BASE_CYCLE_SECONDS = 3;

export const cycleLengthMs = (rotation: Pick<ActionDef, "delaySeconds">[]): number =>
    Math.round(rotation.reduce((sum, action) => sum + action.delaySeconds, BASE_CYCLE_SECONDS) * 1000);
