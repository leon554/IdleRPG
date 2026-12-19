import { Text, View } from "react-native";
import { EFFECTS, formatEffectValue, type EffectStrength } from "@idlerpg/shared";

export function EffectStatLine({ effects }: { effects: EffectStrength[] }) {
    return (
        <View className="flex-row flex-wrap items-center justify-end">
            {effects.map(({ id, strength }, index) => (
                <Text key={id} className="text-textMuted text-xs font-semibold">
                    {index > 0 ? " · " : ""}
                    <Text className="font-bold text-textSecondary">{formatEffectValue(strength)}</Text> {EFFECTS[id].label}
                </Text>
            ))}
        </View>
    );
}
