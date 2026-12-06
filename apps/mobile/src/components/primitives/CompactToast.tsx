import React, { useCallback, useEffect, useRef, useState } from "react";
import { Animated, Pressable, Text, View, useWindowDimensions } from "react-native";
import { useIsFocused } from "expo-router";

type CompactToastOptions = { duration?: number };
type CompactToastItem = { id: number; message: React.ReactNode; duration: number };
type Host = { show: (item: CompactToastItem) => void; release: () => CompactToastItem | null };

const DEFAULT_DURATION_MS = 2500;
const HIDDEN_OFFSET = 8;
const MAX_SCREEN_FRACTION = 1 / 3;
const MIN_HANDOFF_DURATION_MS = 800;
const FADE_OUT_MS = 150;

const hosts: Host[] = [];
let nextId = 1;

const topHost = () => hosts[hosts.length - 1];

export const compactToast = {
    show: (message: React.ReactNode, opts?: CompactToastOptions) =>
        topHost()?.show({ id: nextId++, message, duration: opts?.duration ?? DEFAULT_DURATION_MS }),
};

export function CompactToastHost({ active = true }: { active?: boolean } = {}) {
    const { width } = useWindowDimensions();
    const [item, setItem] = useState<CompactToastItem | null>(null);
    const opacity = useRef(new Animated.Value(0)).current;
    const translateY = useRef(new Animated.Value(HIDDEN_OFFSET)).current;
    const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
    const showing = useRef<{ item: CompactToastItem; expiresAt: number } | null>(null);
    const displayedId = useRef<number | null>(null);

    const hide = useCallback(() => {
        clearTimeout(timer.current);
        showing.current = null;
        const hidingId = displayedId.current;
        Animated.parallel([
            Animated.timing(opacity, { toValue: 0, duration: FADE_OUT_MS, useNativeDriver: true }),
            Animated.timing(translateY, { toValue: HIDDEN_OFFSET, duration: FADE_OUT_MS, useNativeDriver: true }),
        ]).start();
        timer.current = setTimeout(() => {
            setItem((current) => (current?.id === hidingId ? null : current));
        }, FADE_OUT_MS);
    }, [opacity, translateY]);

    const show = useCallback((next: CompactToastItem) => {
        clearTimeout(timer.current);
        showing.current = { item: next, expiresAt: Date.now() + next.duration };
        displayedId.current = next.id;
        setItem(next);
        opacity.setValue(0);
        translateY.setValue(HIDDEN_OFFSET);
        Animated.parallel([
            Animated.spring(translateY, { toValue: 0, useNativeDriver: true, bounciness: 8 }),
            Animated.timing(opacity, { toValue: 1, duration: 120, useNativeDriver: true }),
        ]).start();
        timer.current = setTimeout(hide, next.duration);
    }, [hide, opacity, translateY]);

    const release = useCallback((): CompactToastItem | null => {
        const current = showing.current;
        clearTimeout(timer.current);
        showing.current = null;
        displayedId.current = null;
        opacity.stopAnimation();
        translateY.stopAnimation();
        opacity.setValue(0);
        setItem(null);
        if (!current) return null;
        return { ...current.item, duration: Math.max(MIN_HANDOFF_DURATION_MS, current.expiresAt - Date.now()) };
    }, [opacity, translateY]);

    useEffect(() => {
        if (!active) return;
        const host: Host = { show, release };
        const carried = topHost()?.release();
        hosts.push(host);
        if (carried) show(carried);
        return () => {
            const index = hosts.lastIndexOf(host);
            if (index !== -1) hosts.splice(index, 1);
            const pending = release();
            if (pending) topHost()?.show(pending);
        };
    }, [active, show, release]);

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
                onPress={hide}
                className="rounded-md border border-border bg-surfaceRaised px-2 py-1.5 active:opacity-80"
                style={{
                    maxWidth: width * MAX_SCREEN_FRACTION,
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
