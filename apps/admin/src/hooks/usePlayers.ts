import type { AdminUserPage } from "@idlerpg/shared";
import { playerListPath } from "../api/players";
import { useApiQuery } from "./useApiQuery";

export const usePlayers = (search: string, page: number) => useApiQuery<AdminUserPage>(playerListPath(search, page));
