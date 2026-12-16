import { createStore } from "@/lib/store";
import { readPreference, writePreference } from "@/lib/preferences";

const KEY = "introSeen";

type IntroState = { status: "loading" | "ready"; seen: boolean };

export const introStore = createStore<IntroState>({ status: "loading", seen: false });

export const loadIntroSeen = async () => {
    try {
        introStore.setState({ seen: (await readPreference(KEY)) === "1", status: "ready" });
    } catch {
        introStore.setState({ seen: false, status: "ready" });
    }
};

export const markIntroSeen = async () => {
    if (introStore.getState().seen) return;
    introStore.setState({ seen: true });
    await writePreference(KEY, "1").catch(() => {});
};
