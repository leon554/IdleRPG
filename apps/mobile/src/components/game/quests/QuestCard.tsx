import { Pressable, ScrollView, Text, View } from "react-native";
import { router } from "expo-router";
import FontAwesome from "@expo/vector-icons/FontAwesome";
import { QUESTS, type QuestId, type QuestProgress } from "@idlerpg/shared";
import { Card } from "@/components/primitives/Card";
import { Button } from "@/components/primitives/Button";
import { ProgressBar } from "@/components/primitives/ProgressBar";
import { CoinIcon } from "@/components/game/Gold";
import { toast } from "@/components/primitives/Toast";
import { errorMessage } from "@/lib/api-service-layer/errors";
import { useStore } from "@/lib/store";
import {  claimQuest, questStore } from "@/stores/quests";
import { GameDataUtil } from "@/util/game-data-util";
import { colors } from "@/theme";
import { InfoButton } from '@/components/primitives/InfoButton'
import { QuestCounters, QuestStep, QuestUtils } from "@idlerpg/shared/src/gameData/quests";
import { objectiveRoute } from "./questRoutes";
import { QuestRewards } from "./QuestRewards";
import { SectionHeading } from "@/components/primitives/SectionHeading";
import { compactToast } from "@/components/primitives/CompactToast";
import { useMemo } from "react";
import type { QuestRow } from "@idlerpg/shared";

type StepRowProps = {
    step: QuestStep;
    progress: QuestCounters;
    baselineProgress: QuestCounters;
    isNext: boolean;
};

function StepRow({ step, progress, baselineProgress, isNext }: StepRowProps) {
    const stepProgress = QuestUtils.getStepProgress(step, progress, baselineProgress);
    const route = objectiveRoute(step.objective);

    const done = useMemo(() => QuestUtils.isStepComplete(stepProgress), [stepProgress])
    const count = useMemo(() => `${stepProgress.progressValue - stepProgress.baselineProgressValue} / ${stepProgress.targetValue}`, [stepProgress])

    return (
        <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${step.name}, ${done ? "done" : count}`}
            accessibilityState={{ disabled: done || !route }}
            disabled={done || !route}
            onPress={() => route && router.push(route)}
            className={`flex-row items-center gap-3 rounded-md px-2 py-2 ${isNext ? "bg-surfaceRaised" : ""} active:bg-border`}
        >
            <FontAwesome
                name={done ? "check-circle" : "circle-thin"}
                size={18}
                color={done ? colors.success : isNext ? colors.primary : colors.textMuted}
            />
            <Text className={`flex-1 text-sm ${done ? "text-textMuted line-through" : "text-textSecondary"}`}>
                {step.name}
            </Text>
            {!done && <Text className="text-xs text-textSecondary">{count}</Text>}
            {isNext && <FontAwesome name="chevron-right" size={12} color={colors.primary} />}
        </Pressable>
    );
}

export function QuestCard(progress: {questInfo: QuestRow, progress: QuestCounters}) {

    const claiming = useStore(questStore, (s) => s.claimingId === progress.questInfo.questId);
    const quest = QUESTS[progress.questInfo.questId as keyof typeof QUESTS];
    const doneSteps = quest.steps.filter((step) => QuestUtils.isStepComplete(QuestUtils.getStepProgress(step, progress.progress, progress.questInfo.questStartProgress))).length;
    const complete = QuestUtils.objectivesMet(quest.steps.map(s => s.objective), progress.progress, progress.questInfo.questStartProgress);
    const nextStep = quest.steps.find((step) => !QuestUtils.isStepComplete(QuestUtils.getStepProgress(step, progress.progress, progress.questInfo.questStartProgress)));

    const claim = async () => {
        try {
            await claimQuest(progress.questInfo.questId);
            compactToast.show(
                <View className="items-center gap-1.5">
                    <Text className="text-sm font-semibold text-textPrimary">{quest.name} complete!</Text>
                    <QuestRewards rewards={quest.rewards} iconSize={28} centered />
                </View>,
            );
        } catch (error) {
            toast.error(errorMessage(error));
        }
    };

    return (
        <Card className="gap-3 p-3">
            <View className="gap-1">
                <View className="flex-row items-center justify-between">
                    <View className="flex-row items-center gap-1.5 shrink">
                        <Text accessibilityRole="header" className="text-base font-semibold text-textPrimary shrink">{quest.name}</Text>
                        <InfoButton topic="quests" size={14} />
                    </View>
                    <Text className="text-xs text-textSecondary">{doneSteps} / {quest.steps.length}</Text>
                </View>
                <Text className="text-xs text-textMuted">{quest.description}</Text>
            </View>
            <ProgressBar value={doneSteps} max={quest.steps.length} size="sm" variant={complete ? "success" : "primary"} />
            <ScrollView className="max-h-[150px]" nestedScrollEnabled showsVerticalScrollIndicator={false}>
                {quest.steps.map((step) => (
                    <StepRow key={step.id} step={step} progress={progress.progress} isNext={step === nextStep} baselineProgress={progress.questInfo.questStartProgress}/>
                ))}
            </ScrollView>
            <View className="gap-1.5">
                <SectionHeading>Rewards</SectionHeading>
                <QuestRewards rewards={quest.rewards} />
            </View>
            {complete && (
                <Button
                    title="Claim rewards"
                    fullWidth
                    loading={claiming}
                    onPress={claim}
                />
            )}
        </Card>
    );
}
