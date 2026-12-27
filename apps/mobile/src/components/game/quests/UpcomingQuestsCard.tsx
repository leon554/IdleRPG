import { ScrollView, StyleSheet, Text, View } from "react-native";
import FontAwesome from "@expo/vector-icons/FontAwesome";
import { QUEST_TRACK_IDS, QUESTS, TRACK_QUEST_IDS, type QuestId, type QuestTrackId } from "@idlerpg/shared";
import { Card } from "@/components/primitives/Card";
import { EmptyState } from "@/components/primitives/EmptyState";
import { InfoButton } from "@/components/primitives/InfoButton";
import { colors } from "@/theme";
import { QuestRewards } from "./QuestRewards";

const UPCOMING_PER_TRACK = 1;

const requiredQuestIds = (questId: QuestId) =>
    (QUESTS[questId].requirments ?? [])
        .map((r) => r.requirment)
        .flatMap((r) => (r.type === "quest" ? [r.questId] : []));

const isUnclaimed = (questId: QuestId, activeQuestIds: QuestId[]): boolean =>
    activeQuestIds.includes(questId) || requiredQuestIds(questId).some((id) => isUnclaimed(id, activeQuestIds));

const trackIsLocked = (firstQuestId: QuestId, activeQuestIds: QuestId[]) =>
    requiredQuestIds(firstQuestId).some((id) => isUnclaimed(id, activeQuestIds));

const upcomingFor = (track: QuestTrackId, activeQuestIds: QuestId[]) => {
    const ids = TRACK_QUEST_IDS[track];
    const activeIndex = ids.findIndex((id) => activeQuestIds.includes(id));
    if (activeIndex !== -1) return ids.slice(activeIndex + 1, activeIndex + 1 + UPCOMING_PER_TRACK);

    return trackIsLocked(ids[0], activeQuestIds) ? ids.slice(0, UPCOMING_PER_TRACK) : [];
};

const requiredQuestNames = (questId: QuestId) => requiredQuestIds(questId).map((id) => QUESTS[id].name);

function UpcomingQuest({ questId, isFirst, isLast }: { questId: QuestId; isFirst: boolean; isLast: boolean }) {
    const quest = QUESTS[questId];
    const required = requiredQuestNames(questId);

    return (
        <View
            accessible
            accessibilityLabel={`${quest.name}, locked${required.length ? `, unlocks after ${required.join(", ")}` : ""}`}
            className={`grow gap-3 ${isFirst ? "" : "border-t border-border pt-3"} ${isLast ? "" : "pb-3"}`}
        >
            <View className="gap-0.5">
                <View className="flex-row items-center gap-1.5">
                    <FontAwesome name="lock" size={12} color={colors.textMuted} />
                    <Text numberOfLines={1} className="flex-1 text-sm font-semibold text-textSecondary">{quest.name}</Text>
                </View>
                {required.length > 0 && (
                    <Text numberOfLines={1} className="text-xs text-textMuted">Unlocks after {required.join(", ")}</Text>
                )}
            </View>
            <QuestRewards rewards={quest.rewards} />
        </View>
    );
}

export function UpcomingQuestsCard({ activeQuestIds }: { activeQuestIds: QuestId[] }) {
    const questIds = QUEST_TRACK_IDS.flatMap((track) => upcomingFor(track, activeQuestIds));

    return (
        <View className="grow">
            <Card className="gap-2 p-3" style={StyleSheet.absoluteFill}>
                <View className="gap-0.5 border-b border-border pb-2">
                    <View className="flex-row items-center gap-1.5">
                        <Text accessibilityRole="header" className="text-sm font-semibold text-textSecondary">Up next</Text>
                        <InfoButton topic="quests" size={14} />
                    </View>
                    <Text className="text-xs text-textMuted">Finish your current quests to unlock these.</Text>
                </View>
                {questIds.length === 0 ? (
                    <View className="flex-1 justify-center">
                        <EmptyState title="No more quests" hint="You've reached the end of every quest line." />
                    </View>
                ) : (
                    <ScrollView className="flex-1" contentContainerClassName="grow" nestedScrollEnabled showsVerticalScrollIndicator={false}>
                        {questIds.map((questId, index) => <UpcomingQuest key={questId} questId={questId} isFirst={index === 0} isLast={index === questIds.length - 1} />)}
                    </ScrollView>
                )}
            </Card>
        </View>
    );
}
