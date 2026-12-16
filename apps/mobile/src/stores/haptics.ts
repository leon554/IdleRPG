import { createStore } from "@/lib/store";
import { readPreference, writePreference } from "@/lib/preferences";

const KEY = "hapticsEnabled";

export const hapticsStore = createStore({ enabled: true });

export const loadHapticsPreference = async () => {
    const stored = await readPreference(KEY).catch(() => null);
    if (stored !== null) hapticsStore.setState({ enabled: stored === "1" });
};

export const setHapticsEnabled = async (enabled: boolean) => {
    hapticsStore.setState({ enabled });
    await writePreference(KEY, enabled ? "1" : "0").catch(() => {});
};
