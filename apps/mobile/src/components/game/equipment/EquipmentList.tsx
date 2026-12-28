import { Children, type ReactNode } from "react";
import { View } from "react-native";

export function EquipmentList({ children }: { children: ReactNode }) {
    return (
        <View className="overflow-hidden rounded-md border border-border bg-surfaceRaised">
            {Children.map(children, (child, index) => (
                <View className={index > 0 ? "border-t border-border" : ""}>{child}</View>
            ))}
        </View>
    );
}
