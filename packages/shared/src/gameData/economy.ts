
export const unitSellPrice = (vendorPrice: number, tier: number): number => vendorPrice ** tier;

export const LISTING_TAX = 0.10;
export const listingFee = (unitPrice: number, quantity: number): number => Math.ceil(unitPrice * quantity * LISTING_TAX);

export const LOTTERY_WINNER_SHARE = 0.2;
export const lotteryPrizePool = (totalTickets: number, ticketPrice: number, houseFee: number): number =>
    Math.floor(totalTickets * ticketPrice * (1 - houseFee));
export const lotteryWinnerCount = (ticketHolders: number): number =>
    Math.max(1, Math.floor(ticketHolders * LOTTERY_WINNER_SHARE));

export const PRICE_RANGES = ["24h", "7d", "30d", "all"] as const;
export type PriceRange = (typeof PRICE_RANGES)[number];

const HOUR_MS = 60 * 60 * 1000;
const DAY_MS = 24 * HOUR_MS;

export const PRICE_RANGE_CONFIG: Record<PriceRange, { lookbackMs: number | null; bucketMs: number }> = {
    "24h": { lookbackMs: DAY_MS, bucketMs: HOUR_MS },
    "7d": { lookbackMs: 7 * DAY_MS, bucketMs: 6 * HOUR_MS },
    "30d": { lookbackMs: 30 * DAY_MS, bucketMs: DAY_MS },
    all: { lookbackMs: null, bucketMs: 7 * DAY_MS },
};


export const AVATAR_CHANGE_PRICE = 50_000;

export const INVENTORY_SPACE_STEP = 5;

export const SLOT_PRICE = {
    firstSlot: 30,
    maxSlots: 200,
    firstPrice: 50_000,
    lastPrice: 60_000_000,
    roundTo: 1_000,
} as const;

export const getSlotPrice = (slot: number): number => {
    const { firstSlot, maxSlots: lastSlot, firstPrice, lastPrice, roundTo } = SLOT_PRICE;
    if (slot < firstSlot) return 0;

    const progress = (slot - firstSlot) / (lastSlot - firstSlot);
    const price = firstPrice * (lastPrice / firstPrice) ** progress;
    return Math.round(price / roundTo) * roundTo;
};