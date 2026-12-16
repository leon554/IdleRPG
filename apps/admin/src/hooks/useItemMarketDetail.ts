import type { EconomyRangeDays, ItemMarketDetail } from "@idlerpg/shared";
import { itemMarketDetailPath, type ItemKey } from "../api/economy";
import { useApiQuery } from "./useApiQuery";

export const useItemMarketDetail = (days: EconomyRangeDays, item: ItemKey) =>
    useApiQuery<ItemMarketDetail>(itemMarketDetailPath(days, item));
