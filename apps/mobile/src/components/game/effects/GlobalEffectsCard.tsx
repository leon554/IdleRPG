import { useMemo } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { EFFECTS, formatEffectValue, type GlobalEffect } from "@idlerpg/shared";
import { Card } from "@/components/primitives/Card";
import { Collapsible, ExpandChevron, useExpandProgress } from "@/components/primitives/Collapsible";
import { InfoButton } from "@/components/primitives/InfoButton";
import { SectionHeading } from "@/components/primitives/SectionHeading";
import { useNow } from "@/hooks/useNow";
import { haptics } from "@/lib/haptics";
import { useStore } from "@/lib/store";
import { globalEffectsStore } from "@/stores/globalEffects";
import { globalEffectsExpandedStore, setGlobalEffectsExpanded } from "@/stores/globalEffectsCard";
import { colors } from "@/theme";
import { GameDataUtil } from "@/util/game-data-util";
import { EFFECT_ICONS } from "./EffectChip";

const REFRESH_MS = 30_000;

type TimedEffect = GlobalEffect & { startsAtMs: number; expiresAtMs: number };

export function GlobalEffectsCard() {
    const effects = useStore(globalEffectsStore, (s) => s.effects);
    const expanded = useStore(globalEffectsExpandedStore, (s) => s.value);
    const detailProgress = useExpandProgress(expanded);
    const summaryProgress = useExpandProgress(!expanded);
    const now = useNow(REFRESH_MS);

    const { active, upcoming } = useMemo(() => {
        const timed = effects
            .map((effect) => ({ ...effect, startsAtMs: Date.parse(effect.startsAt), expiresAtMs: Date.parse(effect.expiresAt) }))
            .filter((effect) => effect.expiresAtMs > now);
        return {
            active: timed.filter((e) => e.startsAtMs <= now).sort((a, b) => a.expiresAtMs - b.expiresAtMs),
            upcoming: timed.filter((e) => e.startsAtMs > now).sort((a, b) => a.startsAtMs - b.startsAtMs),
        };
    }, [effects, now]);

    if (active.length === 0 && upcoming.length === 0) return null;

    const toggle = () => {
        haptics.selection();
        setGlobalEffectsExpanded(!expanded);
    };

    return (
        <Card className="p-3">
            <Pressable
                onPress={toggle}
                accessibilityRole="button"
                accessibilityState={{ expanded }}
                accessibilityHint={expanded ? "Hide effect details" : "Show when effects end and what's upcoming"}
                className="flex-row items-center gap-2"
            >
                <View className="flex-1">
                    <View className="flex-row items-center gap-1.5">
                        <SectionHeading>Global effects</SectionHeading>
                        <InfoButton topic="effects" size={12} />
                    </View>
                    <Collapsible progress={summaryProgress}>
                        <View className="pt-1">
                            <ActiveSummary active={active} upcomingCount={upcoming.length} />
                        </View>
                    </Collapsible>
                </View>
                <ExpandChevron progress={detailProgress} size={16} />
            </Pressable>

            <Collapsible progress={detailProgress}>
                <View className="pt-1.5">
                    {active.map((effect) => (
                        <EffectRow key={effect.id} effect={effect} timing={GameDataUtil.formatCountdown(effect.expiresAtMs - now)} />
                    ))}
                    {upcoming.length > 0 && (
                        <View className={`px-2 pb-0.5 ${active.length > 0 ? "pt-1.5" : ""}`}>
                            <SectionHeading>Upcoming</SectionHeading>
                        </View>
                    )}
                    {upcoming.map((effect) => (
                        <EffectRow
                            key={effect.id}
                            effect={effect}
                            timing={`in ${GameDataUtil.formatCountdown(effect.startsAtMs - now)}`}
                            upcoming
                        />
                    ))}
                </View>
            </Collapsible>
        </Card>
    );
}

function ActiveSummary({ active, upcomingCount }: { active: TimedEffect[]; upcomingCount: number }) {
    if (active.length === 0) {
        return <Text className="text-xs text-textMuted">No active effects · {upcomingCount} upcoming</Text>;
    }

    return (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerClassName="gap-3">
            {active.map(({ id, effect }) => (
                <View key={id} className="flex-row items-center gap-1">
                    <MaterialCommunityIcons name={EFFECT_ICONS[effect.id]} size={12} color={colors.textMuted} />
                    <Text className="text-xs text-textMuted">
                        <Text className="font-semibold text-textSecondary">{formatEffectValue(effect.strength)}</Text> {EFFECTS[effect.id].label}
                    </Text>
                </View>
            ))}
        </ScrollView>
    );
}

function EffectRow({ effect, timing, upcoming = false }: { effect: TimedEffect; timing: string; upcoming?: boolean }) {
    const { id, strength } = effect.effect;
    const skill = effect.categoryId ? GameDataUtil.categoryName(effect.categoryId) : "All skills";

    return (
        <View
            accessible
            accessibilityLabel={`${formatEffectValue(strength)} ${EFFECTS[id].label}, ${skill}, ${upcoming ? "starts" : "ends"} ${timing}`}
            className={`flex-row items-center gap-2 px-2 py-1 ${upcoming ? "opacity-60" : ""}`}
        >
            <MaterialCommunityIcons name={EFFECT_ICONS[id]} size={14} color={colors.textMuted} />
            <Text className="flex-1 text-xs text-textMuted" numberOfLines={1}>
                <Text className="font-semibold text-textSecondary">{formatEffectValue(strength)}</Text> {EFFECTS[id].label} · {skill}
            </Text>
            <Text className="text-xs text-textMuted">{timing}</Text>
        </View>
    );
}
