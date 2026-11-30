import type { ReactNode } from "react";
import { Text, View } from "react-native";
import { STAT_CELL, STAT_LABEL_TEXT } from "./styles";

type PriceStatProps = {
    label: string;
    children: ReactNode;
};

export function PriceStat({ label, children }: PriceStatProps) {
    return (
        <View className={STAT_CELL}>
            <Text className={`${STAT_LABEL_TEXT} text-textMuted`}>{label}</Text>
            {children}
        </View>
    );
}
