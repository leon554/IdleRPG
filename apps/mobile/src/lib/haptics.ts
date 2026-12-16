import { useEffect } from "react";
import { Platform } from "react-native";
import * as Haptics from "expo-haptics";
import { hapticsStore } from "@/stores/haptics";

const run = (effect: () => Promise<void>) => {
    if (Platform.OS === "web" || !hapticsStore.getState().enabled) return;
    effect().catch(() => {});
};

export const haptics = {
    selection: () => run(Haptics.selectionAsync),
    tap: () => run(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)),
    success: () => run(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)),
    warning: () => run(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning)),
    error: () => run(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error)),
};

export type HapticFeedback = keyof typeof haptics;

export const useMountHaptic = (feedback: HapticFeedback | null) => {
    useEffect(() => {
        if (feedback) haptics[feedback]();
    }, [feedback]);
};
