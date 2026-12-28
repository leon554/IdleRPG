import { useEffect } from "react";
import { AppState } from "react-native";
import { useAuth } from "@/providers/AuthProvider";
import { toast } from "@/components/primitives/Toast";
import { errorMessage } from "@/lib/api-service-layer/errors";
import { refreshAll, resetAllStores } from "@/stores/refresh";
import { useGlobalEffectStarts } from "@/hooks/useGlobalEffectStarts";
import { loadStaticData } from "@/stores/staticData";
import { onPushWhileOpen, syncPushToken } from "@/lib/push";
import { loadNotifications } from "@/stores/notifications";

export function GameBootstrap() {
    const auth = useAuth();
    const playable = !auth.isLoading && auth.authState === "Signed-In-Email-Verified";

    useGlobalEffectStarts(playable);

    useEffect(() => {
        if (auth.isLoading) return;
        if (!playable) {
            resetAllStores();
            return;
        }
        loadStaticData().catch((error) => toast.error(errorMessage(error)));
        refreshAll().catch((error) => toast.error(errorMessage(error)));
        syncPushToken().catch((error) => console.warn("Push token sync failed", error));
    }, [auth.isLoading, playable]);

    useEffect(() => {
        if (!playable) return;
        const sub = AppState.addEventListener("change", (state) => {
            if (state === "active") refreshAll().catch(() => {});
        });
        return () => sub.remove();
    }, [playable]);

    useEffect(() => {
        if (!playable) return;
        return onPushWhileOpen(() => {
            loadNotifications().catch(() => {});
        });
    }, [playable]);

    return null;
}
