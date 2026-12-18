import { Text, View } from "react-native";
import { Modal, ModalFooter } from "@/components/primitives/Modal";
import { Button } from "@/components/primitives/Button";
import { GameDataUtil } from "@/util/game-data-util";
import type { AwayClaim } from "@/stores/notifications";
import { ClaimedItemsList } from "../ClaimedItemsList";
import { useMountHaptic } from "@/lib/haptics";

export function AwayClaimModal({ awayClaim, onClose }: { awayClaim: AwayClaim; onClose: () => void }) {
    const { result, awayMs } = awayClaim;
    const earnedSomething = result.items.length > 0 || result.xp > 0;
    const failedCycles = result.cyclesClaimed - result.successfulCycles;
    useMountHaptic(earnedSomething ? "success" : null);

    return (
        <Modal visible onClose={onClose} title="While you were away" className="gap-3">
            <View className="gap-1">
                <Text className="text-textSecondary text-sm">
                    You were away for {GameDataUtil.formatDuration(awayMs)}.
                </Text>
                <Text className="text-textSecondary text-sm">
                    {GameDataUtil.formatCompactNumber(result.cyclesClaimed)} cycles completed
                    {failedCycles > 0 ? ` (${GameDataUtil.formatCompactNumber(result.successfulCycles)} successful)` : ""}.
                </Text>
            </View>
            {earnedSomething ? (
                <ClaimedItemsList items={result.items} xp={result.xp} overCapacity={result.overCapacity} />
            ) : (
                <Text className="text-textMuted text-sm">Your task didn&apos;t earn anything this time.</Text>
            )}
            <ModalFooter>
                <Button title="Collect" fullWidth onPress={onClose} />
            </ModalFooter>
        </Modal>
    );
}
