import { Platform } from "react-native";
import * as SecureStore from "expo-secure-store";
import { createStore } from "@/lib/store";

const isWeb = Platform.OS === "web";

export const readPreference = async (key: string) => (isWeb ? localStorage.getItem(key) : await SecureStore.getItemAsync(key));

export const writePreference = async (key: string, value: string) => {
    if (isWeb) localStorage.setItem(key, value);
    else await SecureStore.setItemAsync(key, value);
};

export const createBooleanPreference = (key: string, initial: boolean) => {
    const store = createStore({ value: initial });

    const load = async () => {
        const stored = await readPreference(key).catch(() => null);
        if (stored !== null) store.setState({ value: stored === "1" });
    };

    const set = async (value: boolean) => {
        store.setState({ value });
        await writePreference(key, value ? "1" : "0").catch(() => {});
    };

    return { store, load, set };
};
