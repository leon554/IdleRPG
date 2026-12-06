import type { RarityDef } from "./types.js";

export const RARITIES = {
    common: { name: "Common", tier: 1, color: "#BDB2A0", odds: 1_000_000 },
    uncommon: { name: "Uncommon", tier: 2, color: "#8CC152", odds: 250_000 },
    rare: { name: "Rare", tier: 3, color: "#5DA9DB", odds: 50_000 },
    epic: { name: "Epic", tier: 4, color: "#B886E3", odds: 1000 },
    legendary: { name: "Legendary", tier: 5, color: "#F2C94C", odds: 10 },
    mythical: { name: "Mythical", tier: 6, color: "#F2647A", odds: 1 },
} satisfies Record<string, RarityDef>;

export type RarityId = keyof typeof RARITIES;

export const RARITY_LIST = (Object.entries(RARITIES) as [RarityId, RarityDef][])
    .map(([id, def]) => ({ id, ...def }))
    .sort((a, b) => a.tier - b.tier);
