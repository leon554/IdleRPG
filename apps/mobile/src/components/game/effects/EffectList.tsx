import { View } from "react-native";
import { effectDiff, type EffectStrength } from "@idlerpg/shared";
import { EffectChip } from "./EffectChip";

type EffectListProps = {
    effect: EffectStrength | null;
    compareTo?: EffectStrength | null;
};

export function EffectList({ effect, compareTo }: EffectListProps) {
    if (compareTo === undefined) return effect && <EffectChip effect={effect} />;

    const changes = effectDiff(effect, compareTo);
    if (changes.length === 0) return null;

    return (
        <View className="flex-row flex-wrap gap-1">
            {changes.map((change) => (
                <EffectChip key={change.id + change.strength} effect={change} tone={change.strength > 0 ? "gain" : "loss"} />
            ))}
        </View>
    );
}
