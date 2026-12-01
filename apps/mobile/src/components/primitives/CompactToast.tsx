import React, { useCallback, useEffect, useRef, useState } from "react";
import { Animated, Pressable, Text, useWindowDimensions } from "react-native";

type CompactToastOptions = { duration?: number };
type CompactToastItem = { id: number; message: React.ReactNode; duration: number };
type Listener = (item: CompactToastItem) => void;

const DEFAULT_DURATION_MS = 2500;
const HIDDEN_OFFSET = 8;
const MAX_SCREEN_FRACTION = 1 / 3;

const listeners: Listener[] = [];
let nextId = 1;

export const compactToast = {
    show: (message: React.ReactNode, opts?: CompactToastOptions) =>
        listeners[listeners.length - 1]?.({ id: nextId++, message, duration: opts?.duration ?? DEFAULT_DURATION_MS }),
};

export function CompactToastHost() {
    const { width } = useWindowDimensions();
    const [item, setItem] = useState<CompactToastItem | null>(null);
    const opacity = useRef(new Animated.Value(0)).current;
    const translateY = useRef(new Animated.Value(HIDDEN_OFFSET)).current;
    const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

    const hide = useCallback(() => {
        clearTimeout(timer.current);
        Animated.parallel([
            Animated.timing(opacity, { toValue: 0, duration: 150, useNativeDriver: true }),
            Animated.timing(translateY, { toValue: HIDDEN_OFFSET, duration: 150, useNativeDriver: true }),
        ]).start(({ finished }) => {
            if (finished) setItem(null);
        });
    }, [opacity, translateY]);

    useEffect(() => {
        const listener: Listener = (next) => {
            clearTimeout(timer.current);
            setItem(next);
            opacity.setValue(0);
            translateY.setValue(HIDDEN_OFFSET);
            Animated.parallel([
                Animated.spring(translateY, { toValue: 0, useNativeDriver: true, bounciness: 8 }),
                Animated.timing(opacity, { toValue: 1, duration: 120, useNativeDriver: true }),
            ]).start();
            timer.current = setTimeout(hide, next.duration);
        };
        listeners.push(listener);
        return () => {
            const index = listeners.lastIndexOf(listener);
            if (index !== -1) listeners.splice(index, 1);
            clearTimeout(timer.current);
        };
    }, [hide, opacity, translateY]);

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
