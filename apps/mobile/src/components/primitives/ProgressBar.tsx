import { useEffect } from "react";
import { Text, View, ViewProps } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import { colors } from "@/theme";

type Variant = "primary" | "success" | "warning" | "danger" | "info";
type Size = "sm" | "md" | "lg";

type ProgressBarProps = Omit<ViewProps, "children"> & {
    value: number;
    max?: number;
    variant?: Variant;
    size?: Size;
    color?: string;
    label?: string;
    showValue?: boolean;
    formatValue?: (value: number, max: number) => string;
    animationDuration?: number;
    raisedTrack?: boolean;
    className?: string;
};

const fillColors: Record<Variant, string> = {
    primary: colors.primary,
    success: colors.success,
    warning: colors.warning,
    danger: colors.danger,
    info: colors.info,
};

const sizeStyles: Record<Size, { track: string; text: string }> = {
    sm: { track: "h-1.5", text: "text-xs" },
    md: { track: "h-2.5", text: "text-sm" },
    lg: { track: "h-4", text: "text-base" },
};

const defaultFormat = (value: number, max: number) => `${Math.round((value / max) * 100)}%`;

export function ProgressBar({
    value,
    max = 1,
    variant = "primary",
    size = "md",
    color,
    label,
    showValue = false,
    formatValue = defaultFormat,
    animationDuration = 300,
    raisedTrack = false,
    className = "",
    ...rest
}: ProgressBarProps) {
    const safeMax = max > 0 ? max : 1;
    const clamped = Math.min(Math.max(value, 0), safeMax);
    const percent = (clamped / safeMax) * 100;

    const width = useSharedValue(percent);

    useEffect(() => {
        width.value = animationDuration > 0 ? withTiming(percent, { duration: animationDuration }) : percent;
    }, [percent, animationDuration, width]);

    const fillStyle = useAnimatedStyle(() => ({ width: `${width.value}%` }));

    const hasHeader = !!label || showValue;

    return (
        <View className={`gap-1 ${className}`} {...rest}>
            {hasHeader && (
                <View className="flex-row items-center justify-between">
                    {label ? (
                        <Text className={`text-textSecondary ${sizeStyles[size].text}`}>{label}</Text>
                    ) : (
                        <View />
                    )}
                    {showValue && (
                        <Text className={`text-textMuted ${sizeStyles[size].text}`}>
                            {formatValue(clamped, safeMax)}
                        </Text>
                    )}
                </View>
            )}
            <View
                accessibilityRole="progressbar"
                accessibilityLabel={label}
                accessibilityValue={{ min: 0, max: safeMax, now: clamped }}
                className={`w-full overflow-hidden rounded-full ${raisedTrack ? "bg-surfaceRaisedRaised" : "bg-surfaceRaised"} ${sizeStyles[size].track}`}
            >
                <Animated.View
                    style={[
                        { height: "100%", borderRadius: 9999, backgroundColor: color ?? fillColors[variant] },
                        fillStyle,
                    ]}
                />
            </View>
        </View>
    );
}
