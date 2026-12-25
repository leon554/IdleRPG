import { Pressable, Text } from "react-native";
import { haptics } from "@/lib/haptics";

type FilterChipProps = {
    label: string;
    selected: boolean;
    onPress: () => void;
};

export function FilterChip({ label, selected, onPress }: FilterChipProps) {
    return (
        <Pressable
            onPress={() => {
                haptics.selection();
                onPress();
            }}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: selected }}
            accessibilityLabel={label}
            className={`grow items-center rounded-md border px-3 py-2.5 ${selected ? "border-primary bg-primary" : "border-border bg-surfaceRaised active:bg-surfaceRaisedRaised"}`}
        >
            <Text className={`text-sm font-medium ${selected ? "text-onPrimary" : "text-textSecondary"}`}>{label}</Text>
        </Pressable>
    );
}
