
export type EffectData = {
    name: string,
    label: string,
    description: string,
}

export const EFFECTS = {
    xp_boost: {
        name: "XP Boost",
        label: "XP",
        description: "Increases all XP earned in the skill.",
    },
    yield_boost: {
        name: "Yield Boost",
        label: "Yield",
        description: "Gives a chance to gather or craft one extra item each cycle.",
    },
    cycle_boost: {
        name: "Cycle Speed Boost",
        label: "Speed",
        description: "Makes each task cycle shorter.",
    },
    secondary_drop_boost: {
        name: "Secondary Drop Boost",
        label: "Secondary Drops",
        description: "Increases the chance of secondary drops.",
    },
    heirloom_boost: {
        name: "Heirloom",
        label: "Heirloom",
        description: "Increases the chance of passing down the same rarity as input crafting materials.",
    },
} satisfies Record<string, EffectData>

export type EffectId = keyof typeof EFFECTS;
export const EFFECT_IDS = Object.keys(EFFECTS) as EffectId[];

export type EffectStrength = {
    id: EffectId,
    strength: number
}

const toPercent = (strength: number) => Math.round(strength * 10_000) / 100;

export function formatEffectValue(strength: number): string {
    return `${strength < 0 ? "-" : "+"}${toPercent(Math.abs(strength))}%`;
}

export function formatEffect({ id, strength }: EffectStrength): string {
    return `${formatEffectValue(strength)} ${EFFECTS[id].label}`;
}

export function effectDiff(next: EffectStrength | null, current: EffectStrength | null): EffectStrength[] {
    if (next && current && next.id === current.id) {
        const strength = next.strength - current.strength;
        return toPercent(strength) === 0 ? [] : [{ id: next.id, strength }];
    }
    return [
        ...(next ? [next] : []),
        ...(current ? [{ id: current.id, strength: -current.strength }] : []),
    ];
}

export function consolidateDuplicateEffects(effects: EffectStrength[]): EffectStrength[]{
    const map = new Map<EffectId, number>()
    effects.forEach(e => {
        const prev = map.get(e.id)
        map.set(e.id, prev ? prev + e.strength : e.strength)
    })
    return Array.from(map, ([id, strength]) => ({ id, strength }))
}

export const MAX_CYCLE_SPEED_BOOST = 0.75;

export const EffectApplier = {
    applyXpBoost(value: number, effects: EffectStrength[]) {
        const boost = effects.find(e => e.id === "xp_boost")
        return Math.round(boost ? value * (1 + boost.strength) : value)
    },
    applyYieldBoost(value: number, effects: EffectStrength[]) {
        const boost = effects.find(e => e.id === "yield_boost")
        if(!boost) return value
        return Math.random() <= boost.strength ? value + 1 : value
    },
    applyCycleSpeedBoost(value: number, effects: EffectStrength[]) {
        const boost = effects.find(e => e.id === "cycle_boost")
        if(!boost) return value
        return Math.round(value * (1 - Math.min(boost.strength, MAX_CYCLE_SPEED_BOOST)))
    },
    applySDBoost(value: number, effects: EffectStrength[]) {
        const boost = effects.find(e => e.id === "secondary_drop_boost")
        if(!boost) return value
        return value + boost.strength
    },
    applyHeirloomBoost(value: number, effects: EffectStrength[]) {
        const boost = effects.find(e => e.id === "heirloom_boost")
        if(!boost) return value
        return Math.min(value + boost.strength, 1)
    },
} as const