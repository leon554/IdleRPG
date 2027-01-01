import { EffectApplier, type EffectStrength } from "./effects.js";

export const RARITY_TUNING = {
    qualityBoostPerTier: 0.2,
    craftInputShare: 0.5,
} as const;

export type RarityWeight<Id extends string = string> = { id: Id; tier: number; odds: number };
export type RarityOdds<Id extends string = string> = Partial<Record<Id, number>>;
export type QualityProgress = { quality: number; requirement: number };
export type CraftInput<Id extends string = string> = { rarityId: Id; amount: number };

export type CraftingOddsArgs<Id extends string = string> = QualityProgress & {
    inputs: CraftInput<Id>[];
    allowedRarityIds?: readonly Id[];
};

export function gatheringRarityOdds<Id extends string>(rarities: RarityWeight<Id>[], progress: QualityProgress): RarityOdds<Id> {
    return qualityBoostedOdds(rarities, qualityRatio(progress));
}

export function craftingRarityOdds<Id extends string>(rarities: RarityWeight<Id>[], { inputs, allowedRarityIds, ...progress }: CraftingOddsArgs<Id>, effects: EffectStrength[]): RarityOdds<Id> {
    const ratio = qualityRatio(progress);
    const allowed = allowedRarities(rarities, allowedRarityIds);
    const shares = moveDownToAllowed(inputShares(rarities, inputs, ratio, effects), rarities, allowed);
    const remaining = 1 - sum(Object.values(shares));
    const pool = qualityBoostedOdds(allowed, ratio);

    return fromOdds(allowed.map((r) => [r.id, (shares[r.id] ?? 0) + remaining * (pool[r.id] ?? 0)]));
}

export function rollRarity<Id extends string>(odds: RarityOdds<Id>, random: () => number = Math.random): Id {
    const entries = oddsEntries(odds);
    let roll = random() * sum(entries.map(([, chance]) => chance));
    for (const [rarityId, chance] of entries) {
        roll -= chance;
        if (roll < 0) return rarityId;
    }
    return entries[entries.length - 1][0];
}

const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);

const oddsEntries = <Id extends string>(odds: RarityOdds<Id>) =>
    (Object.entries(odds) as [Id, number | undefined][]).map(([id, chance]): [Id, number] => [id, chance ?? 0]);

const fromOdds = <Id extends string>(entries: [Id, number][]) => Object.fromEntries(entries) as RarityOdds<Id>;

function qualityRatio({ quality, requirement }: QualityProgress): number {
    if (requirement <= 0) return 0;
    return Math.min(Math.max(quality / requirement, 0), 1);
}

function normalize<Id extends string>(weights: RarityOdds<Id>): RarityOdds<Id> {
    const entries = oddsEntries(weights);
    const total = sum(entries.map(([, weight]) => weight));
    return fromOdds(entries.map(([id, weight]) => [id, total > 0 ? weight / total : 0]));
}

function qualityBoostedOdds<Id extends string>(rarities: RarityWeight<Id>[], ratio: number): RarityOdds<Id> {
    const boost = 1 + ratio * RARITY_TUNING.qualityBoostPerTier;
    return normalize(fromOdds(rarities.map((r) => [r.id, r.odds * boost ** (r.tier - 1)])));
}

function allowedRarities<Id extends string>(rarities: RarityWeight<Id>[], allowedRarityIds?: readonly Id[]): RarityWeight<Id>[] {
    if (!allowedRarityIds) return rarities;
    const allowed = rarities.filter((r) => allowedRarityIds.includes(r.id));
    return allowed.length > 0 ? allowed : rarities;
}

function inputShares<Id extends string>(rarities: RarityWeight<Id>[], inputs: CraftInput<Id>[], ratio: number, effects: EffectStrength[]): RarityOdds<Id> {
    const totalUnits = sum(inputs.map((input) => input.amount));
    if (totalUnits <= 0) return {};

    const tierById = new Map(rarities.map((r) => [r.id, r.tier]));
    const shares: RarityOdds<Id> = {};
    for (const { rarityId, amount } of inputs) {
        if ((tierById.get(rarityId) ?? 1) <= 1) continue;
        shares[rarityId] = (
            shares[rarityId] ?? 0) + 
            EffectApplier.applyHeirloomBoost(RARITY_TUNING.craftInputShare, effects)
            * ratio * (amount / totalUnits);
    }
    return shares;
}

function moveDownToAllowed<Id extends string>(shares: RarityOdds<Id>, rarities: RarityWeight<Id>[], allowed: RarityWeight<Id>[]): RarityOdds<Id> {
    const tierById = new Map(rarities.map((r) => [r.id, r.tier]));
    const allowedByTierDesc = [...allowed].sort((a, b) => b.tier - a.tier);
    const moved: RarityOdds<Id> = {};

    for (const [rarityId, share] of oddsEntries(shares)) {
        const tier = tierById.get(rarityId) ?? 1;
        const target = allowedByTierDesc.find((r) => r.tier <= tier);
        if (target) moved[target.id] = (moved[target.id] ?? 0) + share;
    }
    return moved;
}
