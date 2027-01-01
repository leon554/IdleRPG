import type { ComponentProps } from "react";
import { Text, View } from "react-native";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { formatEffect, type EffectId, type EffectStrength } from "@idlerpg/shared";
import { colors } from "@/theme";

export type EffectTone = "neutral" | "gain" | "loss";

export const EFFECT_ICONS: Record<EffectId, ComponentProps<typeof MaterialCommunityIcons>["name"]> = {
    xp_boost: "star-four-points",
    yield_boost: "plus-box-multiple",
    cycle_boost: "lightning-bolt",
    secondary_drop_boost: "dice-multiple",
    heirloom_boost: "family-tree",
};

const TONES: Record<EffectTone, { text: string; icon: string }> = {
    neutral: { text: "text-textSecondary", icon: colors.textSecondary },
    gain: { text: "text-success", icon: colors.success },
    loss: { text: "text-danger", icon: colors.danger },
};

export function EffectChip({ effect, tone = "neutral" }: { effect: EffectStrength; tone?: EffectTone }) {
    const { text, icon } = TONES[tone];
    return (
        <View className="flex-row bg-surfaceRaised items-center gap-1 self-start rounded-md border border-border px-1.5 py-0.5">
            <MaterialCommunityIcons name={EFFECT_ICONS[effect.id]} size={11} color={icon} />
            <Text className={`text-[11px] font-semibold ${text}`}>{formatEffect(effect)}</Text>
        </View>
    );
}
