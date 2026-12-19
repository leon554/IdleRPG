import { useStore } from "@/lib/store";
import { useNow } from "@/hooks/useNow";
import { useEffect, useState } from "react";
import { taskStore } from "@/stores/task";
import { claimTask, stopTask } from "@/stores/task";
import { toast } from "../primitives/Toast";
import { compactToast } from "../primitives/CompactToast";
import { haptics } from "@/lib/haptics";
import { refresh } from "@/stores/refresh";
import { errorMessage, isRetryableError, retryAfterMs } from "@/lib/api-service-layer/errors";
import { useBackoff } from "@/hooks/useBackoff";
import type { BackoffOptions } from "@/lib/backoff";
import { View, Text } from "react-native";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { Button } from "../primitives/Button";
import { Card } from "../primitives/Card";
import { colors } from "@/theme";
import { GameDataUtil } from "@/util/game-data-util";
import { staticDataStore } from "@/stores/staticData";
import { ProgressBar } from "../primitives/ProgressBar";
import { ClaimedItemsList } from "./ClaimedItemsList";
import { InfoButton } from '@/components/primitives/InfoButton'
import { AWAY_CLAIM_CYCLE_THRESHOLD, showAwayClaim } from "@/stores/notifications";

const CLAIM_BACKOFF: BackoffOptions = { baseMs: 2_000, maxMs: 60_000, factor: 2, jitter: 0.2 };

export function ActiveTaskBanner() {
    const taskData = useStore(taskStore, (s) => s);

    const state = useStore(taskStore, (s) => s.status);
    const groupName = useStore(staticDataStore, (s) => s.gatheringGroups.find((g) => g.id === taskData.activeTask?.gatheringGroupId)?.name);
    const taskName = taskData.activeTask?.taskType === "crafting" ? taskData.activeTask.recipe.name : groupName;
    const now = useNow()
    const [stopping, setStopping] = useState(false)
    const elapsedMs = taskData.activeTask ? now - taskData.activeTask.lastClaimedAt.getTime() : 0
    const remainingSeconds = taskData.activeTask ? Math.max(0, Math.ceil((taskData.activeTask.cycleMs - elapsedMs) / 1000)) : 0

    const claimBackoff = useBackoff(CLAIM_BACKOFF);
    const taskKey = taskData.activeTask ? `${taskData.activeTask.startTime.getTime()}:${taskData.activeTask.lastClaimedAt.getTime()}` : null;

    useEffect(() => {
        claimBackoff.reset();
    }, [taskKey]);

    const onClaim = async () => {
        const lastClaimedAt = taskData.activeTask?.lastClaimedAt.getTime() ?? Date.now();
        try {
            const result = await claimTask();
            if (result.cyclesClaimed === 0) {
                claimBackoff.fail("nothing_to_claim");
                return;
            }
            claimBackoff.reset();
            if (result.cyclesClaimed > AWAY_CLAIM_CYCLE_THRESHOLD) {
                return showAwayClaim({ result, awayMs: Date.now() - lastClaimedAt });
            }
            if (result.items.length === 0) return compactToast.show("No items this claim");
            compactToast.show(<ClaimedItemsList items={result.items} xp={result.xp} overCapacity={result.overCapacity} centered onRaised />)
        } catch (error) {
            const message = errorMessage(error);
            const retryable = isRetryableError(error);
            const { shouldNotify } = retryable ? claimBackoff.fail(message, retryAfterMs(error)) : claimBackoff.halt(message);
            if (!retryable) refresh("task", "notifications");
            if (shouldNotify) toast.error(message);
        }
    };

    const onStop = async () => {
        setStopping(true);
        try {
            const result = await stopTask();
            haptics.success();
            if (!result || result.items.length === 0) return compactToast.show("Task stopped")
            compactToast.show(<ClaimedItemsList items={result.items} xp={result.xp} centered onRaised />)
        } catch (error) {
            toast.error(errorMessage(error));
        } finally {
            setStopping(false);
        }
    };

    useEffect(() => {
        if (!taskData.activeTask) return
        if (state === "loading") return
        if (elapsedMs > taskData.activeTask.cycleMs && claimBackoff.canAttempt(now)) {
            onClaim()
        }
    }, [now])

    if (!taskData.activeTask) return null;

    return (
        <View className="px-2 pb-2" style={{ backgroundColor: colors.background }}>
            <Card className="p-3">
                <View className="flex-row justify-between items-center">
                    <View className="gap-2 flex-1 mr-3">
                        <View className="flex-row items-center gap-2">
                            <Text className="text-textPrimary font-semibold shrink" numberOfLines={1}>
                                {taskName}
                            </Text>
                            <InfoButton topic="activeTask" size={14} />
                        </View>
                        <View className="flex-row items-center gap-3">
                            {taskData.activeTask.taskType == "crafting" ?
                            <>
                                <TaskStat
                                    icon="hammer"
                                    label="Crafted"
                                    value={`${GameDataUtil.formatCompactNumber(taskData.activeTask.completedCount)} / ${GameDataUtil.formatCompactNumber(taskData.activeTask.craftCount ?? 0)}`}
                                />
                                <TaskStat
                                    icon="clock-end"
                                    label="Remaining time"
                                    value={GameDataUtil.formatDuration(taskData.activeTask.cycleMs * ((taskData.activeTask.craftCount ?? 0) - taskData.activeTask.completedCount))}
                                />
                            </> :
                            <>
                                <TaskStat
                                    icon="timer-outline"
                                    label="Running for"
                                    value={GameDataUtil.formatDuration(now - taskData.activeTask.startTime.getTime())}
                                />
                                <TaskStat
                                    icon="sack"
                                    label="Gathered"
                                    value={GameDataUtil.formatCompactNumber(taskData.activeTask.completedCount)}
                                />
                            </>
                            }
                            <TaskStat
                                icon="timer-sand"
                                label="Next cycle"
                                value={state == "loading" ? "…" : GameDataUtil.formatDuration(remainingSeconds * 1000)}
                            />
                        </View>
                         <ProgressBar
                            value={Math.min(elapsedMs, taskData.activeTask.cycleMs)}
                            max={taskData.activeTask.cycleMs}
                            size="sm"
                        />
                    </View>
                    <Button
                        title='Stop'
                        size='md'
                        variant="secondary"
                        className="self-center"
                        loading={stopping}
                        onPress={() => onStop()}
                    />
                </View>
            </Card>
        </View>
    );
}

type IconName = React.ComponentProps<typeof MaterialCommunityIcons>["name"];

function TaskStat({ icon, label, value }: { icon: IconName; label: string; value: string }) {
    return (
        <View className="flex-row items-center gap-1" accessible accessibilityLabel={`${label}: ${value}`}>
            <MaterialCommunityIcons name={icon} size={12} color={colors.textMuted} />
            <Text className="text-textMuted text-[10px] font-semibold leading-none">{value}</Text>
        </View>
    );
}
