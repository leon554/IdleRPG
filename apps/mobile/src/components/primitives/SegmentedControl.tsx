import { useContext, useEffect, useRef, useState, type ComponentProps } from "react";
import { Animated, Pressable, StyleSheet, Text, View, type LayoutChangeEvent } from "react-native";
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
};

const SLIDE_SPRING = { speed: 20, bounciness: 4, useNativeDriver: true } as const;

const styles = StyleSheet.create({
    indicator: {
        position: "absolute",
        top: 0,
        bottom: 0,
        left: 0,
        borderRadius: 4,
        backgroundColor: colors.primary,
    },
});

export function SegmentedControl<T extends string>({ options, value, onChange, className = "", raised: raisedProp }: SegmentedControlProps<T>) {
    const inRaisedSurface = useContext(RaisedSurfaceContext);
    const raised = raisedProp ?? inRaisedSurface;
    const [trackWidth, setTrackWidth] = useState(0);
    const [translateX] = useState(() => new Animated.Value(0));
    const hasPositioned = useRef(false);

    const segmentWidth = trackWidth / options.length;
    const selectedIndex = Math.max(0, options.findIndex((option) => option.value === value));

    useEffect(() => {
        if (segmentWidth === 0) return;
        const toValue = selectedIndex * segmentWidth;
        if (!hasPositioned.current) {
            translateX.setValue(toValue);
            hasPositioned.current = true;
            return;
        }
        Animated.spring(translateX, { toValue, ...SLIDE_SPRING }).start();
    }, [selectedIndex, segmentWidth, translateX]);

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
                    <Animated.View style={[styles.indicator, { width: segmentWidth, transform: [{ translateX }] }]} />
                )}
                {options.map((option) => (
                    <Segment
                        key={option.value}
                        option={option}
                        selected={option.value === value}
                        raised={raised}
                        onPress={() => select(option.value)}
                    />
                ))}
            </View>
        </View>
    );
}

type SegmentProps<T extends string> = {
    option: SegmentedControlOption<T>;
    selected: boolean;
    raised: boolean;
    onPress: () => void;
};

function Segment<T extends string>({ option, selected, raised, onPress }: SegmentProps<T>) {
    const showCount = option.count !== undefined && option.count > 0;

    return (
        <Pressable
            onPress={onPress}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            accessibilityLabel={showCount ? `${option.label}, ${option.count}` : option.label}
            className="flex-1 flex-row items-center justify-center gap-1 rounded"
        >
            {option.icon && (
                <MaterialCommunityIcons name={option.icon} size={14} color={selected ? colors.onPrimary : colors.textMuted} />
            )}
            <Text className={`text-xs font-semibold ${selected ? "text-onPrimary" : "text-textSecondary"}`} numberOfLines={1}>
                {option.label}
            </Text>
            {showCount && (
                <View className={`min-w-4 items-center rounded px-1 ${selected ? "bg-onPrimary" : raised ? "bg-surfaceRaisedRaised" : "bg-surfaceRaised"}`}>
                    <Text className={`text-[10px] font-bold ${selected ? "text-primary" : "text-textMuted"}`}>
                        {option.count}
                    </Text>
                </View>
            )}
        </Pressable>
    );
}
