import type { GlobalEffect } from "@idlerpg/shared";
import { globalEffectsPath } from "../api/globalEffects";
import { useApiQuery } from "./useApiQuery";

export const useGlobalEffects = () => useApiQuery<GlobalEffect[]>(globalEffectsPath);
