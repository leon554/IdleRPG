import { Text } from "react-native";
import type { ClaimData } from "@idlerpg/shared";
import { Modal, ModalFooter } from "@/components/primitives/Modal";
import { Button } from "@/components/primitives/Button";
import { ClaimedItemsList } from "../ClaimedItemsList";

export function TaskExpiredModal({ payout, onClose }: { payout: ClaimData; onClose: () => void }) {
    const earnedSomething = payout.items.length > 0 || payout.xp > 0;

    return (
        <Modal visible onClose={onClose} title="Task stopped while you were away" className="gap-3">
            <Text className="text-textSecondary text-sm">
                Tasks stop when you&apos;ve been away for too long. Yours was stopped and everything it earned was collected.
            </Text>
            {earnedSomething ? (
                <ClaimedItemsList items={payout.items} xp={payout.xp} overCapacity={payout.overCapacity} />
            ) : (
                <Text className="text-textMuted text-sm">It didn&apos;t earn anything before it stopped.</Text>
            )}
            <ModalFooter>
                <Button title="Got it" fullWidth onPress={onClose} />
            </ModalFooter>
        </Modal>
    );
}
