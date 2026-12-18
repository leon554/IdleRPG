import { Text, View } from "react-native";
import { QUESTS, type QuestId } from "@idlerpg/shared";
import { Modal, ModalFooter } from "@/components/primitives/Modal";
import { Button } from "@/components/primitives/Button";
import { SectionHeading } from "@/components/primitives/SectionHeading";
import { QuestRewards } from "@/components/game/quests/QuestRewards";
import { useMountHaptic } from "@/lib/haptics";

type QuestUnlockedModalProps = {
    questIds: QuestId[];
    onClose: () => void;
};

function UnlockedQuest({ questId }: { questId: QuestId }) {
    const quest = QUESTS[questId];
    return (
        <View className="gap-2">
            <View className="gap-1">
                <Text className="text-base font-semibold text-textPrimary">{quest.name}</Text>
                <Text className="text-sm text-textSecondary">{quest.description}</Text>
            </View>
            <View className="gap-1.5">
                <SectionHeading>Rewards</SectionHeading>
                <QuestRewards rewards={quest.rewards} />
            </View>
        </View>
    );
}

export function QuestUnlockedModal({ questIds, onClose }: QuestUnlockedModalProps) {
    useMountHaptic("success");
    const title = questIds.length === 1 ? "New quest unlocked" : "New quests unlocked";
    return (
        <Modal visible onClose={onClose} title={title} className="gap-4">
            {questIds.map((questId) => <UnlockedQuest key={questId} questId={questId} />)}
            <ModalFooter>
                <Button title="Let's go" fullWidth onPress={onClose} />
            </ModalFooter>
        </Modal>
    );
}
