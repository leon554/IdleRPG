import { createBooleanPreference } from "@/lib/preferences";

export const {
    store: globalEffectsExpandedStore,
    load: loadGlobalEffectsExpanded,
    set: setGlobalEffectsExpanded,
} = createBooleanPreference("globalEffectsExpanded", false);
