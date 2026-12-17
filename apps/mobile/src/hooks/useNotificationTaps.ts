import { useEffect } from "react";
import { Platform } from "react-native";
import { router, type Href } from "expo-router";
import * as Notifications from "expo-notifications";
import { urlFromResponse } from "@/lib/push";

function open(response: Notifications.NotificationResponse | null) {
    const url = urlFromResponse(response);
    if (!url) return;
    router.push(url as Href);
    Notifications.clearLastNotificationResponseAsync().catch(() => {});
}

export function useNotificationTaps() {
    useEffect(() => {
        if (Platform.OS === "web") return;
        let active = true;

        Notifications.getLastNotificationResponseAsync()
            .then((response) => {
                if (active) open(response);
            })
            .catch(() => {});

        const sub = Notifications.addNotificationResponseReceivedListener(open);
        return () => {
            active = false;
            sub.remove();
        };
    }, []);
}
