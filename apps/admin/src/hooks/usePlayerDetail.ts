import type { AdminUserDetail } from "@idlerpg/shared";
import { playerDetailPath } from "../api/players";
import { useApiQuery } from "./useApiQuery";

export const usePlayerDetail = (userId: string) => useApiQuery<AdminUserDetail>(playerDetailPath(userId));
