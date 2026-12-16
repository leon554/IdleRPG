import { Platform } from "react-native";
import * as SecureStore from "expo-secure-store";

const isWeb = Platform.OS === "web";

export const readPreference = async (key: string) => (isWeb ? localStorage.getItem(key) : await SecureStore.getItemAsync(key));

export const writePreference = async (key: string, value: string) => {
    if (isWeb) localStorage.setItem(key, value);
    else await SecureStore.setItemAsync(key, value);
};
