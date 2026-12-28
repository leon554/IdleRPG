import { Text } from "react-native";
import type { NotificationPayloads } from "@idlerpg/shared";
import { Modal, ModalFooter } from "@/components/primitives/Modal";
import { Button } from "@/components/primitives/Button";
import { useMountHaptic } from "@/lib/haptics";
import { ClaimedItemsList } from "../ClaimedItemsList";

type CraftFinishedModalProps = {
    result: NotificationPayloads["craft_finished"];
    onClose: () => void;
};

export function CraftFinishedModal({ result, onClose }: CraftFinishedModalProps) {
    const { recipeName, completedCount, craftCount, items, xp, overCapacity } = result;
    const ranOut = completedCount < craftCount;
    const earnedSomething = items.length > 0 || xp > 0;
    useMountHaptic(earnedSomething ? "success" : null);

    return (
        <Modal visible onClose={onClose} title="Crafting finished" className="gap-3">
            <Text className="text-textSecondary text-sm">
                {ranOut
                    ? `Made ${completedCount.toLocaleString()} of ${craftCount.toLocaleString()} ${recipeName} crafts before the materials ran out.`
                    : `Your ${recipeName} crafting is done. Everything was added to your inventory.`}
            </Text>
            {earnedSomething && <ClaimedItemsList items={items} xp={xp} />}
            {overCapacity && <Text className="text-warning text-xs">Your inventory is full. Sell items to start another task.</Text>}
            <ModalFooter>
                <Button title="Got it" fullWidth onPress={onClose} />
            </ModalFooter>
        </Modal>
    );
}
