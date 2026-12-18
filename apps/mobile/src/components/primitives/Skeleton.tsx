import { useEffect } from "react";
import { type DimensionValue, type StyleProp, type ViewStyle } from "react-native";
import Animated, { cancelAnimation, Easing, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from "react-native-reanimated";
import { colors } from "@/theme";

const PULSE_DURATION_MS = 800;
const MIN_OPACITY = 0.4;

type SkeletonProps = {
    width?: DimensionValue;
    height: DimensionValue;
    radius?: number;
    style?: StyleProp<ViewStyle>;
    pulse?: boolean;
    raised?: boolean;
};

export function Skeleton({ width = "100%", height, radius = 4, style, pulse = true, raised = false }: SkeletonProps) {
    const opacity = useSharedValue(1);

    useEffect(() => {
        if (!pulse) {
            cancelAnimation(opacity);
            opacity.value = 1;
            return;
        }

        opacity.value = withRepeat(
            withTiming(MIN_OPACITY, { duration: PULSE_DURATION_MS, easing: Easing.inOut(Easing.ease) }),
            -1,
            true,
        );
        return () => cancelAnimation(opacity);
    }, [opacity, pulse]);

    const pulseStyle = useAnimatedStyle(() => ({ opacity: opacity.value }));

    return (
        <Animated.View
            aria-hidden
            style={[{ width, height, borderRadius: radius, backgroundColor: raised ? colors.surfaceRaisedRaised : colors.surfaceRaised }, style, pulseStyle]}
        />
    );
}
