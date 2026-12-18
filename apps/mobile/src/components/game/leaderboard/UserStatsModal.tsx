import { useEffect } from "react";
import { Text, View } from "react-native";
import type { LeaderboardEntry } from "@idlerpg/shared";
import { Modal, MODAL_TOP_OFFSET } from "@/components/primitives/Modal";
import { PixelCircle } from "@/components/primitives/PixelCircle";
import { LoadState } from "@/components/primitives/LoadState";
import { PlayerTotals, SkillSection } from "@/components/game/SkillSection";
import { useStore } from "@/lib/store";
import { loadSelectedUserProgress, progressStore } from "@/stores/progress";
import { useMountHaptic } from "@/lib/haptics";
import { GameDataUtil } from "@/util/game-data-util";
import { YouTag } from "./YouTag";

const { GATHERING_CATEGORY_IDS, CRAFTING_CATEGORY_IDS } = GameDataUtil;

type Props = {
    entry: LeaderboardEntry | null;
    isMe: boolean;
    onClose: () => void;
};

export function UserStatsModal({ entry, isMe, onClose }: Props) {
    const progress = useStore(progressStore, (p) => p.selectedUserProgress);
    const status = useStore(progressStore, (p) => p.selectedUserStatus);
    const userId = entry?.userId;

    const load = () => {
        if (userId) loadSelectedUserProgress(userId).catch(() => {});
    };

    useEffect(load, [userId]);
    useMountHaptic(entry && status === "error" ? "error" : null);

    if (!entry) return null;

    return (
        <Modal
            visible
            onClose={onClose}
            topOffset={MODAL_TOP_OFFSET}
            header={
                <View className="flex-row items-center gap-3">
                    <PixelCircle profileString={entry.profileString} size={48} />
                    <View className="flex-1 gap-0.5">
                        <View className="flex-row items-center gap-2">
                            <Text className="shrink text-base font-semibold text-textPrimary" numberOfLines={1}>
                                {GameDataUtil.capitalize(entry.userName)}
                            </Text>
                            <Text className="text-xs font-semibold text-textMuted">#{entry.rank}</Text>
                            {isMe && <YouTag />}
                        </View>
                        <PlayerTotals totalLevel={entry.totalLevel} totalXp={entry.totalXp} />
                    </View>
                </View>
            }
            className="gap-3"
        >
            {status === "ready" ? (
                <>
                    <View className="border-t border-border pt-3">
                        <SkillSection title="Gathering" ids={GATHERING_CATEGORY_IDS} progress={progress} showProgress />
                    </View>
                    <View className="border-t border-border pt-3">
                        <SkillSection title="Crafting" ids={CRAFTING_CATEGORY_IDS} progress={progress} showProgress />
                    </View>
                </>
            ) : (
                <View className="border-t border-border py-3">
                    <LoadState failed={status === "error"} errorMessage="Couldn't load this player's skills." onRetry={load} />
                </View>
            )}
        </Modal>
    );
}
