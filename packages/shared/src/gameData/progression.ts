export const MAX_LEVEL = 99;
export const XP_CURVE = { scale: 20, exponent: 3.6 };

export const xpForLevel = (level: number): number => {
    if (level <= 1) return 0;
    const { scale, exponent } = XP_CURVE;
    return Math.floor(scale * (level - 1) ** exponent);
};

export const levelForXp = (xp: number): number => {
    if (xp <= 0) return 1;
    const { scale, exponent } = XP_CURVE;

    const estimate = Math.floor((xp / scale) ** (1 / exponent)) + 1;
    let level = Math.min(MAX_LEVEL, Math.max(1, estimate));

    while (level < MAX_LEVEL && xp >= xpForLevel(level + 1)) level++;
    while (level > 1 && xp < xpForLevel(level)) level--;
    return level;
};

export const calculateXp = (xpRate: number, itemTier: number, rarityTier: number, amount = 1): number =>
    xpRate * itemTier * rarityTier * amount;

export const calculateCraftXp = (xpRate: number, recipeTier: number, inputsPerCraft: number, rarityTier: number, crafts = 1): number =>
    calculateXp(xpRate, recipeTier, rarityTier, Math.max(1, inputsPerCraft) * crafts);
