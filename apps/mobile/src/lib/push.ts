import * as Notifications from "expo-notifications";
import * as Device from "expo-device";
import Constants from "expo-constants";
import { Platform } from "react-native";
import { request } from "@/lib/api-service-layer/util";

if (Platform.OS !== "web") {
    Notifications.setNotificationHandler({
        handleNotification: async () => ({
            shouldShowBanner: false,
            shouldShowList: false,
            shouldPlaySound: false,
            shouldSetBadge: false,
        }),
    });
}

export function onPushWhileOpen(listener: () => void): () => void {
    if (Platform.OS === "web") return () => {};
    const sub = Notifications.addNotificationReceivedListener(() => listener());
    return () => sub.remove();
}

let cachedToken: string | null = null;

export function getPushToken(): string | null {
    return cachedToken;
}

function projectId(): string | undefined {
    return Constants.easConfig?.projectId ?? Constants.expoConfig?.extra?.eas?.projectId;
}

export type PushPermissionState = "granted" | "denied" | "undetermined" | "unsupported";

const isSupported = () => Platform.OS !== "web" && Device.isDevice;

export async function getPushPermissionState(): Promise<PushPermissionState> {
    if (!isSupported()) return "unsupported";
    const { granted, status } = await Notifications.getPermissionsAsync();
    if (granted) return "granted";
    return status === Notifications.PermissionStatus.UNDETERMINED ? "undetermined" : "denied";
}

async function sendTokenToApi(): Promise<string> {
    const id = projectId();
    if (!id) throw new Error("EAS projectId is missing from app config");

    const { data } = await Notifications.getExpoPushTokenAsync({ projectId: id });
    await request("/gamedata/push-token", { method: "POST", body: JSON.stringify({ token: data }) });
    cachedToken = data;
    return data;
}

export async function syncPushToken(): Promise<string | null> {
    if ((await getPushPermissionState()) !== "granted") return null;
    return sendTokenToApi();
}

export async function requestPushPermission(): Promise<PushPermissionState> {
    const state = await getPushPermissionState();
    if (state === "unsupported" || state === "denied") return state;
    if (state === "undetermined") {
        const result = await Notifications.requestPermissionsAsync({
            ios: { allowAlert: true, allowBadge: true, allowSound: true },
        });
        if (!result.granted) return "denied";
    }
    await sendTokenToApi();
    return "granted";
}

export async function unregisterPush(): Promise<void> {
    const token = cachedToken;
    if (!token) return;
    cachedToken = null;
    await request("/gamedata/push-token", { method: "DELETE", body: JSON.stringify({ token }) });
}

export function urlFromResponse(response: Notifications.NotificationResponse | null): string | null {
    if (!response || response.actionIdentifier !== Notifications.DEFAULT_ACTION_IDENTIFIER) return null;
    const url = response.notification.request.content.data?.url;
    return typeof url === "string" && url.startsWith("/") ? url : null;
}
