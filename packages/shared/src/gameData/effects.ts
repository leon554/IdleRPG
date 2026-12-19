
export type EffectData = {
    name: string,
    description: string,
    format: (strength: number) => string
}

export const EFFECTS = {
    xp_boost: {
        name: "XP Boost",
        description: "Provides a percentage increase to all XP earned for a given category",
        format: (strength: number) => `+${Math.round(strength*100*100)/100}% XP`
    },
    yield_boost: {
        name: "Yield Boost",
        description: "Provides a percentage chance to craft or gather an aditional item",
        format: (strength: number) => `+${Math.round(strength*100*100)/100}% Yield`
    },
    cycle_boost: {
        name: "Cycle Speed Boost",
        description: "Provides a percentage decrease in the cycle time of a task",
        format: (strength: number) => `+${Math.round(strength*100*100)/100}% Speed`
    },
    secondary_drop_boost: {
        name: "Secondary Drop Boost",
        description: "Increases the likleyhood of a secondary drops for a given category",
        format: (strength: number) => `+${Math.round(strength*100*100)/100}% SDB`
    },
} satisfies Record<string, EffectData>

export type EffectId = keyof typeof EFFECTS;
export const EFFECT_IDS = Object.keys(EFFECTS) as EffectId[];

export type EffectStrength = {
    id: EffectId,
    strength: number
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
} as const