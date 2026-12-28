import { Text, View } from "react-native";
import type { GlobalEffect } from "@idlerpg/shared";
import { Modal, ModalFooter } from "@/components/primitives/Modal";
import { Button } from "@/components/primitives/Button";
import { EffectRow } from "@/components/game/effects/GlobalEffectsCard";
import { useNow } from "@/hooks/useNow";
import { useMountHaptic } from "@/lib/haptics";
import { GameDataUtil } from "@/util/game-data-util";

type GlobalEffectStartedModalProps = {
    effects: GlobalEffect[];
    onClose: () => void;
};

export function GlobalEffectStartedModal({ effects, onClose }: GlobalEffectStartedModalProps) {
    useMountHaptic("success");
    const now = useNow();
    const title = effects.length === 1 ? "Global effect started" : "Global effects started";

    return (
        <Modal visible onClose={onClose} title={title} subtitle="A boost for every player" className="gap-3">
            <View>
                {effects.map((effect) => (
                    <EffectRow key={effect.id} effect={effect} timing={`in ${GameDataUtil.formatCountdown(Date.parse(effect.expiresAt) - now)}`} timingPrefix="Ends " />
                ))}
            </View>
            <Text className="text-textSecondary text-sm">If you have a task running, the boost starts counting after your next claim.</Text>
            <ModalFooter>
                <Button title="Done" fullWidth onPress={onClose} />
            </ModalFooter>
        </Modal>
    );
}
