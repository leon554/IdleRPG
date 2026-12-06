export const unitSellPrice = (vendorPrice: number, tier: number): number => vendorPrice ** tier;

export const LISTING_TAX = 0.10;
export const listingFee = (unitPrice: number, quantity: number): number => Math.ceil(unitPrice * quantity * LISTING_TAX);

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
