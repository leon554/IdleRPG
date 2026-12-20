import { useEffect, useEffectEvent, useMemo } from "react";
import { View } from "react-native";
import { QUEST_TRACK_IDS, QUESTS, questTrack, QuestUtils, type QuestCounters, type QuestRow, type QuestTrackId } from "@idlerpg/shared";
import { useStore } from "@/lib/store";
import { questStore } from "@/stores/quests";
import { questViewStore, setLastViewedQuestTrack } from "@/stores/questView";
import { SwipeableTabs, useSwipeableTabs } from "@/components/primitives/SwipeableTabs";
import { PagerDots } from "@/components/primitives/PagerDots";
import { QuestCard } from "./QuestCard";
import { UpcomingQuestsCard } from "./UpcomingQuestsCard";

type TrackQuest = { track: QuestTrackId; quest: QuestRow };
type QuestPage = QuestTrackId | "upcoming";

const isClaimable = (quest: QuestRow, progress: QuestCounters) =>
    QuestUtils.objectivesMet(QUESTS[quest.questId].steps.map((s) => s.objective), progress, quest.questStartProgress);

function QuestPager({ active, progress }: { active: TrackQuest[]; progress: QuestCounters }) {
    const lastViewed = useStore(questViewStore, (s) => s.track);
    const tracks = useMemo(() => active.map((a) => a.track), [active]);
    const pages = useMemo<QuestPage[]>(() => [...tracks, "upcoming"], [tracks]);
    const claimable = active.filter((a) => isClaimable(a.quest, progress)).map((a) => a.track);
    const fallback = lastViewed && tracks.includes(lastViewed) ? lastViewed : tracks[0];
    const tabs = useSwipeableTabs(pages, claimable[0] ?? fallback);
    const claimableKey = claimable.join(",");

    const showClaimable = useEffectEvent((ready: QuestTrackId[]) => {
        if (ready.length > 0 && !ready.some((track) => track === tabs.value)) tabs.select(ready[0]);
    });

    useEffect(() => {
        showClaimable(claimableKey ? (claimableKey.split(",") as QuestTrackId[]) : []);
    }, [claimableKey]);

    const onChange = (page: QuestPage) => {
        tabs.onChange(page);
        if (page !== "upcoming") setLastViewedQuestTrack(page);
    };

    const questFor = (track: QuestTrackId) => active.find((a) => a.track === track)!.quest;

    return (
        <View className="gap-2">
            <SwipeableTabs
                values={pages}
                value={tabs.value}
                onChange={onChange}
                position={tabs.position}
                animationTarget={tabs.animationTarget}
                renderPage={(page) => page === "upcoming"
                    ? <UpcomingQuestsCard activeQuestIds={active.map((a) => a.quest.questId)} />
                    : <QuestCard fill progress={progress} questInfo={questFor(page)} />}
            />
            <PagerDots count={pages.length} width={1} scrollX={tabs.position} />
        </View>
    );
}

export function ActiveQuests() {
    const quests = useStore(questStore, (s) => s.quests);

    const active = useMemo<TrackQuest[]>(() => {
        if (!quests) return [];
        return quests.quests
            .filter((quest) => quest.claimedAt === null && Object.hasOwn(QUESTS, quest.questId))
            .map((quest) => ({ track: questTrack(quest.questId) ?? QUEST_TRACK_IDS[0], quest }))
            .sort((a, b) => QUEST_TRACK_IDS.indexOf(a.track) - QUEST_TRACK_IDS.indexOf(b.track));
    }, [quests]);

    if (!quests || active.length === 0) return null;

    return <QuestPager key={active.map((a) => a.track).join(",")} active={active} progress={quests.userProgress} />;
}
