import { useContext, useEffect } from "react";
import { StyleSheet, View, type LayoutChangeEvent } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue } from "react-native-reanimated";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import { scheduleOnRN } from "react-native-worklets";
import { colors } from "@/theme";
import { haptics } from "@/lib/haptics";
import { RaisedSurfaceContext } from "./TextBox";
import { useSwipeTabsGesture } from "./SwipeableTabs";

const THUMB_SIZE = 22;
const TRACK_HEIGHT = 6;
const TOUCH_HEIGHT = 36;

type SliderProps = {
    value: number;
    min: number;
    max: number;
    onChange: (value: number) => void;
    disabled?: boolean;
};

function valueAt(x: number, width: number, min: number, max: number) {
    "worklet";
    const usable = Math.max(1, width - THUMB_SIZE);
    const ratio = Math.min(1, Math.max(0, (x - THUMB_SIZE / 2) / usable));
    return Math.round(min + ratio * (max - min));
}

export function Slider({ value, min, max, onChange, disabled = false }: SliderProps) {
    const raised = useContext(RaisedSurfaceContext);
    const pager = useSwipeTabsGesture();
    const width = useSharedValue(0);
    const current = useSharedValue(value);
    const range = Math.max(0, max - min);

    useEffect(() => {
        current.set(value);
    }, [current, value]);

    const emit = (next: number) => {
        if (next === min || next === max) haptics.selection();
        onChange(next);
    };

    const moveTo = (x: number) => {
        "worklet";
        const next = valueAt(x, width.get(), min, max);
        if (next === current.get()) return;
        current.set(next);
        scheduleOnRN(emit, next);
    };

    const pan = usePanGesture({
        enabled: !disabled && range > 0,
        minDistance: 0,
        block: pager,
        onActivate: (e) => moveTo(e.x),
        onUpdate: (e) => moveTo(e.x),
    });

    const progress = () => {
        "worklet";
        return range > 0 ? (current.get() - min) / range : 1;
    };

    const fillStyle = useAnimatedStyle(() => ({
        width: THUMB_SIZE / 2 + progress() * Math.max(0, width.get() - THUMB_SIZE),
    }));

    const thumbStyle = useAnimatedStyle(() => ({
        transform: [{ translateX: progress() * Math.max(0, width.get() - THUMB_SIZE) }],
    }));

    const onLayout = (e: LayoutChangeEvent) => width.set(e.nativeEvent.layout.width);

    return (
        <GestureDetector gesture={pan}>
            <View onLayout={onLayout} style={[styles.touch, disabled && styles.disabled]}>
                <View style={[styles.track, { backgroundColor: raised ? colors.surfaceRaisedRaised : colors.surfaceRaised }]}>
                    <Animated.View style={[styles.fill, fillStyle]} />
                </View>
                <Animated.View style={[styles.thumb, thumbStyle]} />
            </View>
        </GestureDetector>
    );
}

const styles = StyleSheet.create({
    touch: {
        height: TOUCH_HEIGHT,
        justifyContent: "center",
    },
    disabled: {
        opacity: 0.4,
    },
    track: {
        height: TRACK_HEIGHT,
        borderRadius: TRACK_HEIGHT / 2,
        overflow: "hidden",
    },
    fill: {
        height: "100%",
        backgroundColor: colors.primary,
    },
    thumb: {
        position: "absolute",
        left: 0,
        width: THUMB_SIZE,
        height: THUMB_SIZE,
        borderRadius: THUMB_SIZE / 2,
        backgroundColor: colors.primary,
        borderWidth: 3,
        borderColor: colors.onPrimary,
    },
});
