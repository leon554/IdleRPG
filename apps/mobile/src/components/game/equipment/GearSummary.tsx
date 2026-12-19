import { Text, View } from "react-native";
import { effectDiff, type CategoryStats, type EffectStrength } from "@idlerpg/shared";
import { GameDataUtil } from "@/util/game-data-util";
import { EffectList } from "../effects/EffectList";
import { STAT_KEYS, StatList } from "./StatList";

type Gear = { stats: CategoryStats; effect: EffectStrength | null };

const hasNonZero = (stats: CategoryStats) => STAT_KEYS.some((key) => stats[key] !== 0);

export function GearSummary({ stats, effect, compareTo }: Gear & { compareTo?: Gear }) {
    const showStats = compareTo ? hasNonZero(GameDataUtil.statDiff(stats, compareTo.stats)) : hasNonZero(stats) || !effect;

    if (compareTo && !showStats && effectDiff(effect, compareTo.effect).length === 0) {
        return <Text className="text-xs text-textMuted">No change</Text>;
    }

    return (
        <View className="gap-1">
            {showStats && <StatList stats={stats} compareTo={compareTo?.stats} />}
            <EffectList effect={effect} compareTo={compareTo?.effect} />
        </View>
    );
}
