import { Pressable, Text, View } from "react-native";
import Feather from "@expo/vector-icons/Feather";
import { colors } from "@/theme";
import { haptics } from "@/lib/haptics";

export function FilterButton({ activeCount, onPress }: { activeCount: number; onPress: () => void }) {
    const active = activeCount > 0;

    return (
        <Pressable
            onPress={() => {
                haptics.tap();
                onPress();
            }}
            accessibilityRole="button"
            accessibilityLabel={active ? `Filter items, ${activeCount} active` : "Filter items"}
            className={`w-12 flex-row items-center justify-center gap-1 rounded-md border bg-surface active:bg-surfaceRaised ${active ? "border-primary" : "border-border"}`}
        >
            <Feather name="sliders" size={16} color={active ? colors.primary : colors.textMuted} />
            {active && (
                <View className="min-w-4 items-center rounded bg-primary px-1">
                    <Text className="text-[10px] font-bold text-onPrimary">{activeCount}</Text>
                </View>
            )}
        </Pressable>
    );
}
