import React, { useCallback, useEffect, useState } from "react";
import { Animated, Pressable, Text, View, useWindowDimensions } from "react-native";
import { useIsFocused } from "expo-router";
import { createStore, useStore } from "@/lib/store";
import { compactToastsStore } from "@/stores/toasts";

type CompactToastOptions = { duration?: number };
type CompactToastItem = { id: number; message: React.ReactNode; expiresAt: number };
type CompactToastState = { item: CompactToastItem | null; hostIds: number[] };

const DEFAULT_DURATION_MS = 2500;
const HIDDEN_OFFSET = 8;
const MAX_SCREEN_FRACTION = 0.8;
const PADDING_X = 8;
const BORDER_WIDTH = 1;
const MIN_HANDOFF_DURATION_MS = 800;
const FADE_OUT_MS = 150;

const compactToastStore = createStore<CompactToastState>({ item: null, hostIds: [] });
let nextId = 1;
let nextHostId = 1;

export const compactToast = {
    show: (message: React.ReactNode, opts?: CompactToastOptions) => {
        if (!compactToastsStore.getState().value) return;
        if (compactToastStore.getState().hostIds.length === 0) return;
        const expiresAt = Date.now() + (opts?.duration ?? DEFAULT_DURATION_MS);
        compactToastStore.setState({ item: { id: nextId++, message, expiresAt } });
    },
};

const clearItem = (id: number) =>
    compactToastStore.setState((state) => (state.item?.id === id ? { item: null } : {}));

const registerHost = (hostId: number) => {
    compactToastStore.setState((state) => ({ hostIds: [...state.hostIds, hostId] }));
    return () =>
        compactToastStore.setState((state) => {
            const hostIds = state.hostIds.filter((id) => id !== hostId);
            return hostIds.length === 0 ? { hostIds, item: null } : { hostIds };
        });
};

export function useCompactToastContentWidth() {
    const { width } = useWindowDimensions();
    return width * MAX_SCREEN_FRACTION - 2 * (PADDING_X + BORDER_WIDTH);
}

export function CompactToastHost({ active = true }: { active?: boolean } = {}) {
    const { width } = useWindowDimensions();
    const [hostId] = useState(() => nextHostId++);
    const [opacity] = useState(() => new Animated.Value(0));
    const [translateY] = useState(() => new Animated.Value(HIDDEN_OFFSET));
    const isTop = useStore(compactToastStore, (state) => state.hostIds[state.hostIds.length - 1] === hostId);
    const storedItem = useStore(compactToastStore, (state) => state.item);
    const item = isTop ? storedItem : null;

    const hide = useCallback((id: number) => {
        Animated.parallel([
            Animated.timing(opacity, { toValue: 0, duration: FADE_OUT_MS, useNativeDriver: true }),
            Animated.timing(translateY, { toValue: HIDDEN_OFFSET, duration: FADE_OUT_MS, useNativeDriver: true }),
        ]).start(({ finished }) => {
            if (finished) clearItem(id);
        });
    }, [opacity, translateY]);

    useEffect(() => {
        if (!active) return;
        return registerHost(hostId);
    }, [active, hostId]);

    useEffect(() => {
        if (!item) return;
        opacity.setValue(0);
        translateY.setValue(HIDDEN_OFFSET);
        Animated.parallel([
            Animated.spring(translateY, { toValue: 0, useNativeDriver: true, bounciness: 8 }),
            Animated.timing(opacity, { toValue: 1, duration: 120, useNativeDriver: true }),
        ]).start();
        const timer = setTimeout(() => hide(item.id), Math.max(MIN_HANDOFF_DURATION_MS, item.expiresAt - Date.now()));
        return () => {
            clearTimeout(timer);
            opacity.stopAnimation();
            translateY.stopAnimation();
        };
    }, [item, hide, opacity, translateY]);

    if (!item) return null;

    return (
        <Animated.View
            pointerEvents="box-none"
            style={{
                position: "absolute",
                bottom: "100%",
                left: 0,
                right: 0,
                alignItems: "center",
                paddingBottom: 6,
                opacity,
                transform: [{ translateY }],
            }}
        >
            <Pressable
                key={item.id}
                onPress={() => hide(item.id)}
                className="rounded-md border-border bg-surfaceRaised py-1.5 active:opacity-80"
                style={{
                    maxWidth: width * MAX_SCREEN_FRACTION,
                    paddingHorizontal: PADDING_X,
                    borderWidth: BORDER_WIDTH,
                    shadowColor: "#000",
                    shadowOpacity: 0.35,
                    shadowRadius: 6,
                    shadowOffset: { width: 0, height: 2 },
                    elevation: 4,
                }}
            >
                {typeof item.message === "string" ? (
                    <Text className="text-xs font-medium text-textPrimary text-center">{item.message}</Text>
                ) : (
                    item.message
                )}
            </Pressable>
        </Animated.View>
    );
}

export function CompactToastAnchor({ children }: { children: React.ReactNode }) {
    const isFocused = useIsFocused();

    return (
        <View className="relative">
            <CompactToastHost active={isFocused} />
            {children}
        </View>
    );
}
