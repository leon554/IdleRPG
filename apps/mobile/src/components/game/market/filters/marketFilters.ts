import { matchesItemFilters, type ItemFilters, type MarketSummary } from "@idlerpg/shared";

export type MarketFilters = Omit<ItemFilters, "search">;

export const NO_FILTERS: MarketFilters = { kinds: [], skills: [] };

export const countFilters = ({ kinds, skills }: MarketFilters) => kinds.length + skills.length;

export const toggleOption = <T>(selected: readonly T[], option: T): T[] =>
    selected.includes(option) ? selected.filter((other) => other !== option) : [...selected, option];

export const filterSummaries = (summaries: MarketSummary[], search: string, filters: MarketFilters) =>
    summaries.filter(({ item }) => matchesItemFilters(item, { search, ...filters }));
