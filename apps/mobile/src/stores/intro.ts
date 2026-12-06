import { Platform } from "react-native";
import * as SecureStore from "expo-secure-store";
import { createStore } from "@/lib/store";

const KEY = "introSeen";
const isWeb = Platform.OS === "web";

type IntroState = { status: "loading" | "ready"; seen: boolean };

export const introStore = createStore<IntroState>({ status: "loading", seen: false });

const readSeen = async () => (isWeb ? localStorage.getItem(KEY) : await SecureStore.getItemAsync(KEY)) === "1";

const writeSeen = async () => {
    if (isWeb) localStorage.setItem(KEY, "1");
    else await SecureStore.setItemAsync(KEY, "1");
};

export const loadIntroSeen = async () => {
    try {
        introStore.setState({ seen: await readSeen(), status: "ready" });
    } catch {
        introStore.setState({ seen: false, status: "ready" });
    }
};

export const markIntroSeen = async () => {
    if (introStore.getState().seen) return;
    introStore.setState({ seen: true });
    await writeSeen().catch(() => {});
};
