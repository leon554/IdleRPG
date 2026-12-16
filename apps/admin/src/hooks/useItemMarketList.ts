import type { EconomyRangeDays, ItemMarketList, ItemMarketSort } from "@idlerpg/shared";
import { itemMarketListPath } from "../api/economy";
import { useApiQuery } from "./useApiQuery";

export const useItemMarketList = (days: EconomyRangeDays, sort: ItemMarketSort, search: string) =>
    useApiQuery<ItemMarketList>(itemMarketListPath(days, sort, search));
