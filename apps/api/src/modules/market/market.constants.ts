// Lives in shared game data so the app can show the same fee before an order is placed
export { LISTING_TAX, listingFee } from "@idlerpg/shared";

// Each price history range's lookback and bucket size. Shared so the app's chart axis matches.
export { PRICE_RANGE_CONFIG as PRICE_HISTORY_RANGES } from "@idlerpg/shared";

// History only changes when a trade happens; trades also clear their item's entries straight away
export const PRICE_HISTORY_CACHE_TTL_MS = 60_000;
