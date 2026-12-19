import { createBooleanPreference } from "@/lib/preferences";

export const {
    store: hapticsStore,
    load: loadHapticsPreference,
    set: setHapticsEnabled,
} = createBooleanPreference("hapticsEnabled", true);
