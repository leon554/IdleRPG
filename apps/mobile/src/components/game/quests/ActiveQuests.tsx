import { isQuestId } from "@idlerpg/shared";
import { useStore } from "@/lib/store";
import { questStore } from "@/stores/quests";
import { QuestCard } from "./QuestCard";

export function ActiveQuests() {
    const quests = useStore(questStore, (s) => s.quests);

    return quests
        .filter((quest) => quest.claimedAt === null)
        .map((quest) => isQuestId(quest.questId) && <QuestCard key={quest.questId} quest={{ ...quest, questId: quest.questId }} />);
}
