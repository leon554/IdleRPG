import type { EconomyOverview, EconomyRangeDays } from "@idlerpg/shared";
import { economyOverviewPath } from "../api/economy";
import { useApiQuery } from "./useApiQuery";

export const useEconomyOverview = (days: EconomyRangeDays) => useApiQuery<EconomyOverview>(economyOverviewPath(days));
