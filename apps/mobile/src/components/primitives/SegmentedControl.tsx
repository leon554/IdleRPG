import { useContext, useEffect, useState, type ComponentProps } from "react";
import { Pressable, StyleSheet, View, type LayoutChangeEvent } from "react-native";
import Animated, { interpolateColor, useAnimatedStyle, useSharedValue, withSpring, type SharedValue } from "react-native-reanimated";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { colors } from "@/theme";
import { haptics } from "@/lib/haptics";
import { RaisedSurfaceContext } from "./TextBox";

export type SegmentedControlIcon = ComponentProps<typeof MaterialCommunityIcons>["name"];

export type SegmentedControlOption<T extends string> = {
    value: T;
    label: string;
    icon?: SegmentedControlIcon;
    count?: number;
};

type SegmentedControlProps<T extends string> = {
    options: SegmentedControlOption<T>[];
    value: T;
    onChange: (value: T) => void;
    className?: string;
    raised?: boolean
    position?: SharedValue<number>;
};

const SLIDE_SPRING = { damping: 20, stiffness: 260, mass: 0.8 } as const;

const styles = StyleSheet.create({
    selectedIcon: {
        position: "absolute",
    },
    label: {
        fontSize: 12,
        lineHeight: 16,
        fontWeight: "600",
    },
    badge: {
        minWidth: 16,
        alignItems: "center",
        borderRadius: 4,
        paddingHorizontal: 4,
    },
    badgeText: {
        fontSize: 10,
        fontWeight: "700",
    },
    indicator: {
        position: "absolute",
        top: 0,
        bottom: 0,
        left: 0,
        borderRadius: 4,
        backgroundColor: colors.primary,
    },
});

export function SegmentedControl<T extends string>({ options, value, onChange, className = "", raised: raisedProp, position }: SegmentedControlProps<T>) {
    const inRaisedSurface = useContext(RaisedSurfaceContext);
    const raised = raisedProp ?? inRaisedSurface;
    const [trackWidth, setTrackWidth] = useState(0);
    const selectedIndex = Math.max(0, options.findIndex((option) => option.value === value));
    const ownPosition = useSharedValue(selectedIndex);
    const indicatorPosition = position ?? ownPosition;

    const segmentWidth = trackWidth / options.length;

    useEffect(() => {
        if (position) return;
        ownPosition.set(withSpring(selectedIndex, SLIDE_SPRING));
    }, [position, ownPosition, selectedIndex]);

    const indicatorStyle = useAnimatedStyle(() => ({
        width: segmentWidth,
        transform: [{ translateX: indicatorPosition.get() * segmentWidth }],
    }));

    const select = (next: T) => {
        if (next === value) return;
        haptics.selection();
        onChange(next);
    };

    const onTrackLayout = (event: LayoutChangeEvent) => setTrackWidth(event.nativeEvent.layout.width);

    return (
        <View className={`rounded-md border border-border ${raised ? "bg-surfaceRaised" : "bg-surface"} p-0.5 ${className}`}>
            <View className="h-10 flex-row" onLayout={onTrackLayout} accessibilityRole="tablist">
                {segmentWidth > 0 && (
                    <Animated.View style={[styles.indicator, indicatorStyle]} />
                )}
                {options.map((option, index) => (
                    <Segment
                        key={option.value}
                        option={option}
                        index={index}
                        position={indicatorPosition}
                        selected={option.value === value}
                        raised={raised}
                        onPress={() => select(option.value)}
                    />
                ))}
            </View>
        </View>
    );
}

function selectedAmount(position: number, index: number) {
    "worklet";
    return Math.min(1, Math.max(0, 1 - Math.abs(position - index)));
}

type SegmentProps<T extends string> = {
    option: SegmentedControlOption<T>;
    index: number;
    position: SharedValue<number>;
    selected: boolean;
    raised: boolean;
    onPress: () => void;
};

function Segment<T extends string>({ option, index, position, selected, raised, onPress }: SegmentProps<T>) {
    const showCount = option.count !== undefined && option.count > 0;
    const badgeColor = raised ? colors.surfaceRaisedRaised : colors.surfaceRaised;

    const labelStyle = useAnimatedStyle(() => ({
        color: interpolateColor(selectedAmount(position.get(), index), [0, 1], [colors.textSecondary, colors.onPrimary]),
    }));
    const selectedIconStyle = useAnimatedStyle(() => ({
        opacity: selectedAmount(position.get(), index),
    }));
    const badgeStyle = useAnimatedStyle(() => ({
        backgroundColor: interpolateColor(selectedAmount(position.get(), index), [0, 1], [badgeColor, colors.onPrimary]),
    }));
    const badgeTextStyle = useAnimatedStyle(() => ({
        color: interpolateColor(selectedAmount(position.get(), index), [0, 1], [colors.textMuted, colors.primary]),
    }));

    return (
        <Pressable
            onPress={onPress}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            accessibilityLabel={showCount ? `${option.label}, ${option.count}` : option.label}
            className="flex-1 flex-row items-center justify-center gap-1 rounded"
        >
            {option.icon && (
                <View>
                    <MaterialCommunityIcons name={option.icon} size={14} color={colors.textMuted} />
                    <Animated.View style={[styles.selectedIcon, selectedIconStyle]}>
                        <MaterialCommunityIcons name={option.icon} size={14} color={colors.onPrimary} />
                    </Animated.View>
                </View>
            )}
            <Animated.Text style={[styles.label, labelStyle]} numberOfLines={1}>
                {option.label}
            </Animated.Text>
            {showCount && (
                <Animated.View style={[styles.badge, badgeStyle]}>
                    <Animated.Text style={[styles.badgeText, badgeTextStyle]}>
                        {option.count}
                    </Animated.Text>
                </Animated.View>
            )}
        </Pressable>
    );
}
