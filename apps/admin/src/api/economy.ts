import type { EconomyRangeDays, ItemMarketSort } from "@idlerpg/shared";
import { buildPath } from "./client";

export type ItemKey = {
    kind: string;
    id: string;
    rarityId: string;
};

export const economyOverviewPath = (days: EconomyRangeDays) => buildPath("/admin/economy", { days });

export const itemMarketListPath = (days: EconomyRangeDays, sort: ItemMarketSort, search: string) =>
    buildPath("/admin/economy/items", { days, sort, search });

export const itemMarketDetailPath = (days: EconomyRangeDays, item: ItemKey) =>
    buildPath("/admin/economy/item", { days, itemKind: item.kind, itemId: item.id, rarityId: item.rarityId });
