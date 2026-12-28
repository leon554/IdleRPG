import type { ReactNode } from "react";
import { Text, View } from "react-native";
import { Card } from "@/components/primitives/Card";
import { ItemIcon } from "../item/ItemIcon";

type EquipmentRowProps = {
    equipmentId: string;
    name: string;
    rarity?: { color: string };
    meta?: ReactNode;
    detail: ReactNode;
    trailing?: ReactNode;
    dimmed?: boolean;
    onPress?: () => void;
    children?: ReactNode;
};

export function EquipmentRow({ equipmentId, name, rarity, meta, detail, trailing, dimmed = false, onPress, children }: EquipmentRowProps) {
    return (
        <Card variant="none" className="p-3 active:bg-surfaceRaisedRaised" onPress={onPress}>
            <View className={`flex-row items-center justify-between gap-2 ${dimmed ? "opacity-50" : ""}`}>
                <View className="flex-row items-center gap-2 flex-1">
                    <ItemIcon item={{ type: "equipment", id: equipmentId }} rarity={rarity} size={36} />
                    <View className="gap-1 flex-1">
                        <View className="flex-row gap-1 items-center">
                            <Text className="text-textPrimary shrink" numberOfLines={1}>{name}</Text>
                            {meta}
                        </View>
                        {detail}
                    </View>
                </View>
                {trailing}
            </View>
            {children}
        </Card>
    );
}
