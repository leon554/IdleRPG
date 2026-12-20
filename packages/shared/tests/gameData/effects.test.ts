import { afterEach, describe, expect, it, vi } from "vitest";
import {
    consolidateDuplicateEffects,
    EffectApplier,
    effectDiff,
    EFFECTS,
    formatEffect,
    formatEffectValue,
    MAX_CYCLE_SPEED_BOOST,
    type EffectStrength,
} from "../../src/gameData/effects.js";

const xp = (strength: number): EffectStrength => ({ id: "xp_boost", strength });
const cycle = (strength: number): EffectStrength => ({ id: "cycle_boost", strength });
const yieldBoost = (strength: number): EffectStrength => ({ id: "yield_boost", strength });
const drop = (strength: number): EffectStrength => ({ id: "secondary_drop_boost", strength });

afterEach(() => {
    vi.restoreAllMocks();
});

describe("formatEffectValue", () => {
    it("shows a signed percentage", () => {
        expect(formatEffectValue(0.05)).toBe("+5%");
        expect(formatEffectValue(-0.125)).toBe("-12.5%");
        expect(formatEffectValue(0)).toBe("+0%");
    });

    it("rounds to two decimal places", () => {
        expect(formatEffectValue(0.123456)).toBe("+12.35%");
    });
});

describe("formatEffect", () => {
    it("puts the value before the effect label", () => {
        expect(formatEffect(xp(0.1))).toBe(`+10% ${EFFECTS.xp_boost.label}`);
        expect(formatEffect(cycle(-0.2))).toBe(`-20% ${EFFECTS.cycle_boost.label}`);
    });
});

describe("effectDiff", () => {
    it("returns the change when the effect type stays the same", () => {
        expect(effectDiff(xp(0.3), xp(0.1))).toEqual([{ id: "xp_boost", strength: expect.closeTo(0.2) }]);
    });

    it("returns nothing when the change is too small to show", () => {
        expect(effectDiff(xp(0.1), xp(0.1))).toEqual([]);
        expect(effectDiff(xp(0.10004), xp(0.1))).toEqual([]);
    });

    it("adds the new effect and removes the old one when the type changes", () => {
        expect(effectDiff(xp(0.2), cycle(0.1))).toEqual([xp(0.2), cycle(-0.1)]);
    });

    it("handles a missing side", () => {
        expect(effectDiff(xp(0.2), null)).toEqual([xp(0.2)]);
        expect(effectDiff(null, xp(0.2))).toEqual([xp(-0.2)]);
        expect(effectDiff(null, null)).toEqual([]);
    });
});

describe("consolidateDuplicateEffects", () => {
    it("adds up effects of the same type", () => {
        expect(consolidateDuplicateEffects([xp(0.1), cycle(0.2), xp(0.15)])).toEqual([
            { id: "xp_boost", strength: expect.closeTo(0.25) },
            cycle(0.2),
        ]);
    });

    it("keeps a sum that starts from zero", () => {
        expect(consolidateDuplicateEffects([xp(0), xp(0.1)])).toEqual([xp(0.1)]);
    });

    it("returns nothing for no effects", () => {
        expect(consolidateDuplicateEffects([])).toEqual([]);
    });
});

describe("EffectApplier.applyXpBoost", () => {
    it("multiplies xp by the boost and rounds", () => {
        expect(EffectApplier.applyXpBoost(100, [xp(0.25)])).toBe(125);
        expect(EffectApplier.applyXpBoost(7, [xp(0.5)])).toBe(11);
    });

    it("ignores other effects", () => {
        expect(EffectApplier.applyXpBoost(100, [cycle(0.5), yieldBoost(1)])).toBe(100);
    });
});

describe("EffectApplier.applyCycleSpeedBoost", () => {
    const shortest = Math.round(1000 * (1 - MAX_CYCLE_SPEED_BOOST));

    it("uses a sensible cap", () => {
        expect(MAX_CYCLE_SPEED_BOOST).toBeGreaterThan(0);
        expect(MAX_CYCLE_SPEED_BOOST).toBeLessThan(1);
    });

    it("shortens the cycle by the boost", () => {
        const boost = MAX_CYCLE_SPEED_BOOST / 2;
        expect(EffectApplier.applyCycleSpeedBoost(1000, [cycle(boost)])).toBe(Math.round(1000 * (1 - boost)));
    });

    it(`never shortens a cycle by more than the cap`, () => {
        expect(EffectApplier.applyCycleSpeedBoost(1000, [cycle(MAX_CYCLE_SPEED_BOOST)])).toBe(shortest);
        expect(EffectApplier.applyCycleSpeedBoost(1000, [cycle((1 + MAX_CYCLE_SPEED_BOOST) / 2)])).toBe(shortest);
        expect(EffectApplier.applyCycleSpeedBoost(1000, [cycle(5)])).toBe(shortest);
    });

    it("leaves the cycle alone without a boost", () => {
        expect(EffectApplier.applyCycleSpeedBoost(1000, [xp(0.5)])).toBe(1000);
    });
});

describe("EffectApplier.applyYieldBoost", () => {
    it("adds one item when the roll is within the boost chance", () => {
        vi.spyOn(Math, "random").mockReturnValue(0.1);
        expect(EffectApplier.applyYieldBoost(3, [yieldBoost(0.2)])).toBe(4);
    });

    it("adds nothing when the roll misses", () => {
        vi.spyOn(Math, "random").mockReturnValue(0.3);
        expect(EffectApplier.applyYieldBoost(3, [yieldBoost(0.2)])).toBe(3);
    });

    it("does not roll without a boost", () => {
        const random = vi.spyOn(Math, "random");
        expect(EffectApplier.applyYieldBoost(3, [xp(1)])).toBe(3);
        expect(random).not.toHaveBeenCalled();
    });
});

describe("EffectApplier.applySDBoost", () => {
    it("adds the boost to the drop chance", () => {
        expect(EffectApplier.applySDBoost(0.1, [drop(0.05)])).toBeCloseTo(0.15);
    });

    it("leaves the chance alone without a boost", () => {
        expect(EffectApplier.applySDBoost(0.1, [xp(1)])).toBe(0.1);
    });
});
