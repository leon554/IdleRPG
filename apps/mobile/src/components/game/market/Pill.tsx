import { Text, View } from "react-native";

export function Pill({ label, onRaised = false }: { label: string; onRaised?: boolean }) {
    return (
        <View className={`justify-center rounded-md px-1.5 py-0.5 shrink ${onRaised ? "bg-surfaceRaisedRaised" : "bg-surfaceRaised"}`}>
            <Text className="text-textMuted text-[10px] font-semibold" numberOfLines={1}>{label}</Text>
        </View>
    );
}
