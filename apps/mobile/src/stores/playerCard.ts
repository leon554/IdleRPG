import { createBooleanPreference } from "@/lib/preferences";

export const {
    store: playerCardExpandedStore,
    load: loadPlayerCardExpanded,
    set: setPlayerCardExpanded,
} = createBooleanPreference("playerCardExpanded", false);
