import { useStore } from "@/lib/store";
import { questStore } from "@/stores/quests";
import { QuestCard } from "./QuestCard";

export function ActiveQuests() {
    const quests = useStore(questStore, (s) => s.quests);
    if(!quests) return 

    return quests.quests
        .filter((quest) => quest.claimedAt === null)
        .map((quest) => <QuestCard key={quest.questId} progress={quests.userProgress}
        questInfo={quest} />);
}
