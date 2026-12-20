import { createBooleanPreference } from "@/lib/preferences";

export const {
    store: toastsStore,
    load: loadToastsPreference,
    set: setToastsEnabled,
} = createBooleanPreference("toastsEnabled", true);

export const {
    store: compactToastsStore,
    load: loadCompactToastsPreference,
    set: setCompactToastsEnabled,
} = createBooleanPreference("compactToastsEnabled", true);
