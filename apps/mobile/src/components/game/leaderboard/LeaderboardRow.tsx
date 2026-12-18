import { memo } from "react";
import { Pressable, Text, View } from "react-native";
import type { LeaderboardEntry } from "@idlerpg/shared";
import { PixelCircle } from "@/components/primitives/PixelCircle";
import { GameDataUtil } from "@/util/game-data-util";
import { haptics } from "@/lib/haptics";
import { YouTag } from "./YouTag";

type LeaderboardRowProps = {
    entry: LeaderboardEntry;
    isMe: boolean;
    isLast?: boolean;
    onPress: (entry: LeaderboardEntry) => void;
};

export const LeaderboardRow = memo(function LeaderboardRow({ entry, isMe, isLast = true, onPress }: LeaderboardRowProps) {
    const name = GameDataUtil.capitalize(entry.userName);

    return (
        <Pressable
            className={`flex-row items-center gap-3 px-4 py-3 active:bg-surfaceRaised ${isMe ? "bg-primary/10" : ""} ${isLast ? "" : "border-b border-border"}`}
            onPress={() => {
                haptics.tap();
                onPress(entry);
            }}
            accessibilityRole="button"
            accessibilityLabel={`${name}, rank ${entry.rank}`}
        >
            <Text className="min-w-8 text-center text-sm font-semibold text-textMuted">{entry.rank}</Text>
            <PixelCircle profileString={entry.profileString} size={32} />
            <View className="flex-1 gap-0.5">
                <View className="flex-row items-center gap-2">
                    <Text className="shrink font-medium text-textPrimary" numberOfLines={1}>{name}</Text>
                    {isMe && <YouTag />}
                </View>
                <Text className="text-xs text-textSecondary">
                    Total Lv <Text className="font-semibold text-textPrimary">{entry.totalLevel}</Text>
                </Text>
            </View>
            <Text className="text-sm text-textSecondary">
                <Text className="font-semibold text-textPrimary">{GameDataUtil.formatCompactNumber(entry.totalXp)}</Text> XP
            </Text>
        </Pressable>
    );
});
