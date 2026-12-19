import { Text, View } from "react-native";
import { Modal, ModalFooter } from "@/components/primitives/Modal";
import { Button } from "@/components/primitives/Button";
import { GameDataUtil } from "@/util/game-data-util";
import type { AwayClaim } from "@/stores/notifications";
import { ClaimedItemsList } from "../ClaimedItemsList";
import { useMountHaptic } from "@/lib/haptics";
import { ClaimedItemNotificationList } from "../ClaimedItemNotificationList";

export function AwayClaimModal({ awayClaim, onClose }: { awayClaim: AwayClaim; onClose: () => void }) {
    const { result, awayMs } = awayClaim;
    const earnedSomething = result.items.length > 0 || result.xp > 0;
    const failedCycles = result.cyclesClaimed - result.successfulCycles;
    useMountHaptic(earnedSomething ? "success" : null);

    return (
        <Modal visible onClose={onClose} title="While you were away" className="gap-3">
            <View className="gap-1 mb-3">
                <Text className="text-textSecondary text-sm">
                    You were away for 
                    {<Text className="text-textPrimary text-sm font-semibold">
                       {""} {GameDataUtil.formatDuration(awayMs)}{" "}
                    </Text>} 
                    and in that time {<Text className="text-textPrimary text-sm font-semibold">
                       {""}{GameDataUtil.formatCompactNumber(result.cyclesClaimed)}{""}
                    </Text>} cycles completed
                </Text>
            </View>
            {earnedSomething ? (
                <ClaimedItemNotificationList items={result.items} xp={result.xp} overCapacity={result.overCapacity} />
            ) : (
                <Text className="text-textMuted text-sm">Your task didn&apos;t earn anything this time.</Text>
            )}
            <ModalFooter>
                <Button title="Collect" fullWidth onPress={onClose} />
            </ModalFooter>
        </Modal>
    );
}
