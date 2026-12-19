import type { ReactNode } from "react";
import { View } from "react-native";

type RewardPanelProps = {
    height: number;
    onRaised?: boolean;
    children: ReactNode;
};

export function RewardPanel({ height, onRaised = false, children }: RewardPanelProps) {
    const background = onRaised ? "bg-surfaceRaisedRaised" : "bg-surfaceRaised";

    return (
        <View className={`flex-row items-center gap-1 rounded-md border border-border px-2 ${background}`} style={{ height }}>
            {children}
        </View>
    );
}
