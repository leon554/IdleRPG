import { Text, View } from "react-native";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import type { EquippedSlot } from "@idlerpg/shared";
import { Card } from "@/components/primitives/Card";
import { colors } from "@/theme";
import { ItemIcon } from "../item/ItemIcon";
import { slotLabel } from "./slotGear";

type SlotRowProps = {
    slot: EquippedSlot;
    disabled: boolean;
    onPress: () => void;
};

export function SlotRow({ slot: { slot, equipped }, disabled, onPress }: SlotRowProps) {
    const label = slotLabel(slot);

    return (
        <Card
            className={`gap-2 flex-row items-center ${disabled ? "opacity-60" : ""}`}
            style={{ padding: 10, paddingRight: 4, height: 70 }}
            accessibilityLabel={`${label}, ${equipped?.equipment.name ?? "empty"}`}
            onPress={onPress}
        >
            {equipped ? (
                <ItemIcon item={{ type: "equipment", id: equipped.equipment.id }} rarity={equipped.rarity} size={52} />
            ) : (
                <View className="h-[52px] w-[52px] items-center justify-center rounded-md border border-border">
                    <MaterialCommunityIcons name="plus" size={22} color={colors.borderStrong} />
                </View>
            )}
            <Text className={`flex-1 text-[13px] ${equipped ? "text-textSecondary" : "text-textMuted"}`} numberOfLines={2}>
                {equipped ? equipped.equipment.name : label}
            </Text>
        </Card>
    );
}
