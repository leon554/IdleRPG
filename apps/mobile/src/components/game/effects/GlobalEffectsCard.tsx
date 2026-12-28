import { useMemo } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { EFFECTS, formatEffectValue, type GlobalEffect } from "@idlerpg/shared";
import { Card } from "@/components/primitives/Card";
import { Collapsible, ExpandChevron, useExpandProgress } from "@/components/primitives/Collapsible";
import { CardHeader } from "@/components/primitives/CardHeader";
import { CardSection } from "@/components/primitives/CardSection";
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
            <View className="flex-row gap-2">
                <View className="flex-1">
                    <CardHeader title="Global effects" info="effects" />
                    <Collapsible progress={summaryProgress}>
                        <Pressable onPress={toggle} accessible={false} className="pt-1">
                            <ActiveSummary active={active} upcomingCount={upcoming.length} />
                        </Pressable>
                    </Collapsible>
                </View>
                <Pressable
                    onPress={toggle}
                    hitSlop={8}
                    accessibilityRole="button"
                    accessibilityState={{ expanded }}
                    accessibilityLabel={expanded ? "Hide effect details" : "Show when effects end and what's upcoming"}
                    className="justify-center pl-2"
                >
                    <ExpandChevron progress={detailProgress} />
                </Pressable>
            </View>

            <Collapsible progress={detailProgress}>
                <View className="gap-2.5 pt-2">
                    {active.length > 0 && (
                        <View>
                            {active.map((effect) => (
                                <EffectRow key={effect.id} effect={effect} timing={GameDataUtil.formatCountdown(effect.expiresAtMs - now)} />
                            ))}
                        </View>
                    )}
                    {upcoming.length > 0 && (
                        <CardSection title="Upcoming" divided={active.length > 0}>
                            <View>
                                {upcoming.map((effect) => (
                                    <EffectRow
                                        key={effect.id}
                                        effect={effect}
                                        timing={`in ${GameDataUtil.formatCountdown(effect.startsAtMs - now)}`}
                                        upcoming
                                    />
                                ))}
                            </View>
                        </CardSection>
                    )}
                </View>
            </Collapsible>
        </Card>
    );
}

function ActiveSummary({ active, upcomingCount }: { active: TimedEffect[]; upcomingCount: number }) {
    if (active.length === 0) {
        return <Text className="text-sm text-textMuted">No active effects · {upcomingCount} upcoming</Text>;
    }

    return (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerClassName="gap-3">
            {active.map(({ id, effect }) => (
                <View key={id} className="flex-row items-center gap-1">
                    <MaterialCommunityIcons name={EFFECT_ICONS[effect.id]} size={14} color={colors.textMuted} />
                    <Text className="text-sm text-textMuted">
                        <Text className="font-semibold text-xs text-textSecondary">{formatEffectValue(effect.strength)}</Text> {EFFECTS[effect.id].label}
                    </Text>
                </View>
            ))}
        </ScrollView>
    );
}

type EffectRowProps = { effect: GlobalEffect; timing: string; timingPrefix?: string; upcoming?: boolean };

export function EffectRow({ effect, timing, timingPrefix = "", upcoming = false }: EffectRowProps) {
    const { id, strength } = effect.effect;
    const skill = effect.categoryId ? GameDataUtil.categoryName(effect.categoryId) : "All skills";

    return (
        <View
            accessible
            accessibilityLabel={`${formatEffectValue(strength)} ${EFFECTS[id].label}, ${skill}, ${upcoming ? "starts" : "ends"} ${timing}`}
            className="flex-row items-center gap-2 py-1"
        >
            <MaterialCommunityIcons name={EFFECT_ICONS[id]} size={16} color={colors.textMuted} />
            <Text className="flex-1 text-sm text-textMuted" numberOfLines={1}>
                <Text className="font-semibold text-textSecondary">{formatEffectValue(strength)}</Text> {EFFECTS[id].label} · {skill}
            </Text>
            <Text className="text-xs text-textMuted">{timingPrefix}{timing}</Text>
        </View>
    );
}
