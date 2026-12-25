import { itemFitsSkill, itemKind, type CategoryId, type ItemKindId, type ItemRef, type MarketSummary } from "@idlerpg/shared";

export type MarketFilters = {
    kinds: readonly ItemKindId[];
    skills: readonly CategoryId[];
};

export const NO_FILTERS: MarketFilters = { kinds: [], skills: [] };

export const countFilters = ({ kinds, skills }: MarketFilters) => kinds.length + skills.length;

export const toggleOption = <T>(selected: readonly T[], option: T): T[] =>
    selected.includes(option) ? selected.filter((other) => other !== option) : [...selected, option];

function matchesKinds(item: ItemRef, kinds: MarketFilters["kinds"]) {
    if (kinds.length === 0) return true;
    const kind = itemKind(item);
    return kind !== null && kinds.includes(kind);
}

const matchesSkills = (item: ItemRef, skills: MarketFilters["skills"]) =>
    skills.length === 0 || skills.some((skill) => itemFitsSkill(item, skill));

export function filterSummaries(summaries: MarketSummary[], search: string, { kinds, skills }: MarketFilters) {
    const term = search.trim().toLowerCase();
    return summaries.filter(({ item }) =>
        item.name.toLowerCase().includes(term) && matchesKinds(item, kinds) && matchesSkills(item, skills),
    );
}
