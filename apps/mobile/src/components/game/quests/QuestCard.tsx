import { Pressable, ScrollView, Text, View } from "react-native";
import { router } from "expo-router";
import FontAwesome from "@expo/vector-icons/FontAwesome";
import { isQuestComplete, isStepComplete, QUESTS, stepProgress, type QuestId, type QuestProgress, type QuestStepDef } from "@idlerpg/shared";
import { Card } from "@/components/primitives/Card";
import { Button } from "@/components/primitives/Button";
import { ProgressBar } from "@/components/primitives/ProgressBar";
import { CoinIcon } from "@/components/game/Gold";
import { toast } from "@/components/primitives/Toast";
import { errorMessage } from "@/lib/api-service-layer/errors";
import { useStore } from "@/lib/store";
import { claimQuest, questStore } from "@/stores/quests";
import { GameDataUtil } from "@/util/game-data-util";
import { colors } from "@/theme";
import { objectiveRoute } from "./questRoutes";
import { InfoButton } from '@/components/primitives/InfoButton'

type StepRowProps = {
    step: QuestStepDef;
    progress: Record<string, number>;
    isNext: boolean;
};

function StepRow({ step, progress, isNext }: StepRowProps) {
    const done = isStepComplete(step, progress);
    const route = objectiveRoute(step.objective);
    const count = `${stepProgress(step, progress)} / ${step.objective.amount}`;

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

export function QuestCard({ quest: { questId, progress } }: { quest: QuestProgress & { questId: QuestId } }) {
    const claiming = useStore(questStore, (s) => s.claimingId === questId);
    const quest = QUESTS[questId];
    const doneSteps = quest.steps.filter((step) => isStepComplete(step, progress)).length;
    const complete = isQuestComplete(quest, progress);
    const nextStep = quest.steps.find((step) => !isStepComplete(step, progress));

    const claim = async () => {
        try {
            const result = await claimQuest(questId);
            toast.success(`${quest.name} complete! +${GameDataUtil.formatCompactNumber(result.goldEarned)} gold`);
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
                    <StepRow key={step.id} step={step} progress={progress} isNext={step === nextStep} />
                ))}
            </ScrollView>
            {complete ? (
                <Button
                    title={`Claim ${GameDataUtil.formatCompactNumber(quest.reward.gold)} gold`}
                    rightIcon={<CoinIcon size={14} />}
                    fullWidth
                    loading={claiming}
                    onPress={claim}
                />
            ) : (
                <View className="flex-row items-center justify-center gap-1">
                    <Text className="text-xs text-textMuted">Reward {GameDataUtil.formatCompactNumber(quest.reward.gold)}</Text>
                    <CoinIcon size={10} />
                </View>
            )}
        </Card>
    );
}
