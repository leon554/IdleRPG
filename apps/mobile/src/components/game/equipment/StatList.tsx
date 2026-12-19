import { Text, View } from "react-native";
import type { CategoryStats } from "@idlerpg/shared";
import { GameDataUtil } from "@/util/game-data-util";

const STAT_LABELS: Record<keyof CategoryStats, string> = {
    progress: "P",
    quality: "Q",
    yield: "Y",
    gatheringPoints: "GP",
};
export const STAT_KEYS = Object.keys(STAT_LABELS) as (keyof CategoryStats)[];

export function StatList({ stats, compareTo }: { stats: CategoryStats; compareTo?: CategoryStats }) {
    const diff = compareTo ? GameDataUtil.statDiff(stats, compareTo) : null;
    const keys = diff ? STAT_KEYS.filter((k) => diff[k] !== 0) : STAT_KEYS;

    if (diff && keys.length === 0) return <Text className="text-xs text-textMuted">No change</Text>;

    return (
        <View className="flex-row flex-wrap items-center">
            {keys.map((key, index) => {
                const value = diff ? diff[key] : stats[key];
                const color = !diff ? "text-textSecondary" : value > 0 ? "text-success" : "text-danger";
                const number = (
                    <Text className={`font-bold ${color}`}>
                        {diff && value > 0 ? "+" : ""}{GameDataUtil.roundToSignificant(value, 3)}
                    </Text>
                );
                return (
                    <Text key={key} className="text-textMuted text-xs font-semibold">
                        {index > 0 ? " · " : ""}
                        {key === "gatheringPoints" ? <>{number} {STAT_LABELS[key]}</> : <>{STAT_LABELS[key]} {number}</>}
                    </Text>
                );
            })}
        </View>
    );
}
