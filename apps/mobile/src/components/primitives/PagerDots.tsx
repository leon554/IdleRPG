import { View } from "react-native";
import Animated, { interpolate, interpolateColor, useAnimatedStyle, type SharedValue } from "react-native-reanimated";
import { colors } from "@/theme";

const DOT = 8;
const ACTIVE_DOT = 24;

function Dot({ index, width, scrollX }: { index: number; width: number; scrollX: SharedValue<number> }) {
    const style = useAnimatedStyle(() => {
        const range = [(index - 1) * width, index * width, (index + 1) * width];
        return {
            width: interpolate(scrollX.value, range, [DOT, ACTIVE_DOT, DOT], "clamp"),
            backgroundColor: interpolateColor(scrollX.value, range, [colors.border, colors.primary, colors.border]),
        };
    });

    return <Animated.View style={[{ height: DOT, borderRadius: DOT / 2 }, style]} />;
}

export function PagerDots({ count, width, scrollX }: { count: number; width: number; scrollX: SharedValue<number> }) {
    return (
        <View className="flex-row items-center justify-center gap-2" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
            {Array.from({ length: count }, (_, index) => (
                <Dot key={index} index={index} width={width} scrollX={scrollX} />
            ))}
        </View>
    );
}
