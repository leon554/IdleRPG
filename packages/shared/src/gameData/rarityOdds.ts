export const RARITY_TUNING = {
    qualityBoostPerTier: 0.2,
    craftInputShare: 0.5,
} as const;

export type RarityWeight = { id: string; tier: number; odds: number };
export type RarityOdds = Record<string, number>;
export type QualityProgress = { quality: number; requirement: number };
export type CraftInput = { rarityId: string; amount: number };

export type CraftingOddsArgs = QualityProgress & {
    inputs: CraftInput[];
    allowedRarityIds?: readonly string[];
};

export function gatheringRarityOdds(rarities: RarityWeight[], progress: QualityProgress): RarityOdds {
    return qualityBoostedOdds(rarities, qualityRatio(progress));
}

export function craftingRarityOdds(rarities: RarityWeight[], { inputs, allowedRarityIds, ...progress }: CraftingOddsArgs): RarityOdds {
    const ratio = qualityRatio(progress);
    const allowed = allowedRarities(rarities, allowedRarityIds);
    const shares = moveDownToAllowed(inputShares(rarities, inputs, ratio), rarities, allowed);
    const remaining = 1 - sum(Object.values(shares));
    const pool = qualityBoostedOdds(allowed, ratio);

    return Object.fromEntries(allowed.map((r) => [r.id, (shares[r.id] ?? 0) + remaining * pool[r.id]]));
}

export function rollRarity(odds: RarityOdds, random: () => number = Math.random): string {
    const entries = Object.entries(odds);
    let roll = random() * sum(entries.map(([, chance]) => chance));
    for (const [rarityId, chance] of entries) {
        roll -= chance;
        if (roll < 0) return rarityId;
    }
    return entries[entries.length - 1][0];
}

const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);

function qualityRatio({ quality, requirement }: QualityProgress): number {
    if (requirement <= 0) return 0;
    return Math.min(Math.max(quality / requirement, 0), 1);
}

function normalize(weights: RarityOdds): RarityOdds {
    const total = sum(Object.values(weights));
    return Object.fromEntries(Object.entries(weights).map(([id, weight]) => [id, total > 0 ? weight / total : 0]));
}

function qualityBoostedOdds(rarities: RarityWeight[], ratio: number): RarityOdds {
    const boost = 1 + ratio * RARITY_TUNING.qualityBoostPerTier;
    return normalize(Object.fromEntries(rarities.map((r) => [r.id, r.odds * boost ** (r.tier - 1)])));
}

function allowedRarities(rarities: RarityWeight[], allowedRarityIds?: readonly string[]): RarityWeight[] {
    if (!allowedRarityIds) return rarities;
    const allowed = rarities.filter((r) => allowedRarityIds.includes(r.id));
    return allowed.length > 0 ? allowed : rarities;
}

function inputShares(rarities: RarityWeight[], inputs: CraftInput[], ratio: number): RarityOdds {
    const totalUnits = sum(inputs.map((input) => input.amount));
    if (totalUnits <= 0) return {};

    const tierById = new Map(rarities.map((r) => [r.id, r.tier]));
    const shares: RarityOdds = {};
    for (const { rarityId, amount } of inputs) {
        if ((tierById.get(rarityId) ?? 1) <= 1) continue;
        shares[rarityId] = (shares[rarityId] ?? 0) + RARITY_TUNING.craftInputShare * ratio * (amount / totalUnits);
    }
    return shares;
}

function moveDownToAllowed(shares: RarityOdds, rarities: RarityWeight[], allowed: RarityWeight[]): RarityOdds {
    const tierById = new Map(rarities.map((r) => [r.id, r.tier]));
    const allowedByTierDesc = [...allowed].sort((a, b) => b.tier - a.tier);
    const moved: RarityOdds = {};

    for (const [rarityId, share] of Object.entries(shares)) {
        const tier = tierById.get(rarityId) ?? 1;
        const target = allowedByTierDesc.find((r) => r.tier <= tier);
        if (target) moved[target.id] = (moved[target.id] ?? 0) + share;
    }
    return moved;
}
