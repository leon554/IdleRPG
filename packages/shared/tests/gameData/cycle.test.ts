import { describe, expect, it } from "vitest";
import { ACTIONS } from "../../src/gameData/actions.js";
import { BASE_CYCLE_SECONDS, cycleLengthMs } from "../../src/gameData/cycle.js";

describe("cycleLengthMs", () => {
    it("is the base cycle for an empty rotation", () => {
        expect(cycleLengthMs([])).toBe(BASE_CYCLE_SECONDS * 1000);
    });

    it("adds the delay of every action, counting repeats", () => {
        const { basic_strike, careful_strike } = ACTIONS;
        expect(cycleLengthMs([basic_strike, basic_strike, careful_strike])).toBe(
            Math.round((BASE_CYCLE_SECONDS + basic_strike.delaySeconds * 2 + careful_strike.delaySeconds) * 1000),
        );
    });

    it("returns whole milliseconds", () => {
        expect(cycleLengthMs([{ delaySeconds: 0.12345 }])).toBe(Math.round((BASE_CYCLE_SECONDS + 0.12345) * 1000));
    });
});
