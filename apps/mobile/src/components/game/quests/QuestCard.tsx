import { Pressable, ScrollView, Text, useWindowDimensions, View, type LayoutChangeEvent } from "react-native";
import { router, type Href } from "expo-router";
import FontAwesome from "@expo/vector-icons/FontAwesome";
import { useMemo, useState } from "react";
import { QUESTS, QuestUtils, type QuestCounters, type QuestRow, type QuestStepDef, type StepProgress } from "@idlerpg/shared";
import { Card } from "@/components/primitives/Card";
import { Button } from "@/components/primitives/Button";
import { ProgressBar } from "@/components/primitives/ProgressBar";
import { toast } from "@/components/primitives/Toast";
import { compactToast } from "@/components/primitives/CompactToast";
import { InfoButton } from "@/components/primitives/InfoButton";
import { CardSection } from "@/components/primitives/CardSection";
import { errorMessage } from "@/lib/api-service-layer/errors";
import { haptics } from "@/lib/haptics";
import { useStore } from "@/lib/store";
import { claimQuest, questStore } from "@/stores/quests";
import { colors } from "@/theme";
import { objectiveRoute } from "./questRoutes";
import { QuestRewards } from "./QuestRewards";

const VISIBLE_STEPS = 4;
const ESTIMATED_STEP_HEIGHT = 36;

type StepState = {
    step: QuestStepDef;
    progress: StepProgress;
    done: boolean;
    route: Href | null;
};

function StepRow({ step, progress, done, route, isNext, onLayout }: StepState & { isNext: boolean; onLayout?: (e: LayoutChangeEvent) => void }) {
    const count = progress.kind === "level"
        ? `Lv ${progress.current} / ${progress.target}`
        : `${progress.current} / ${progress.target}`;

    return (
        <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${step.name}, ${done ? "done" : count}`}
            accessibilityState={{ disabled: done || !route }}
            disabled={done || !route}
            onPress={() => {
                if (!route) return;
                haptics.tap();
                router.push(route);
            }}
            onLayout={onLayout}
            className={`flex-row items-center gap-3 rounded-md px-2 py-2 ${isNext ? "bg-surfaceRaised" : ""} active:bg-border`}
        >
            <FontAwesome
                name={done ? "check-circle" : "circle-thin"}
                size={18}
                color={done ? colors.success : isNext ? colors.primary : colors.textMuted}
            />
            <Text numberOfLines={1} className={`flex-1 text-sm ${done ? "text-textMuted line-through" : "text-textSecondary"}`}>
                {step.name}
            </Text>
            {!done && <Text className="text-xs text-textSecondary">{count}</Text>}
            {isNext && <FontAwesome name="chevron-right" size={12} color={colors.primary} />}
        </Pressable>
    );
}

export function QuestCard(progress: { questInfo: QuestRow; progress: QuestCounters; fill?: boolean }) {
    const claiming = useStore(questStore, (s) => s.claimingId === progress.questInfo.questId);
    const quest = QUESTS[progress.questInfo.questId as keyof typeof QUESTS];
    const baseline = progress.questInfo.questStartProgress;

    const steps = useMemo<StepState[]>(() => quest.steps.map((step) => {
        const stepProgress = QuestUtils.getStepProgress(step, progress.progress, baseline);
        return { step, progress: stepProgress, done: QuestUtils.isStepComplete(stepProgress), route: objectiveRoute(step.objective) };
    }), [quest, progress.progress, baseline]);

    const doneSteps = steps.filter((s) => s.done).length;
    const complete = doneSteps === steps.length;
    const nextStep = steps.find((s) => !s.done);
    const { fontScale } = useWindowDimensions();
    const [stepHeight, setStepHeight] = useState(ESTIMATED_STEP_HEIGHT * fontScale);
    const onFirstStepLayout = (e: LayoutChangeEvent) => setStepHeight(e.nativeEvent.layout.height);

    const claim = async () => {
        try {
            await claimQuest(progress.questInfo.questId);
            haptics.success();
            compactToast.show(
                <View className="items-center gap-1.5">
                    <Text className="text-sm font-semibold text-textPrimary">{quest.name} complete!</Text>
                    <QuestRewards rewards={quest.rewards} iconSize={28} centered onRaised />
                </View>,
            );
        } catch (error) {
            toast.error(errorMessage(error));
        }
    };

    return (
        <Card className={`gap-2 p-3 ${progress.fill ? "grow" : ""}`}>
            <View className="gap-0.5">
                <View className="flex-row items-center justify-between gap-2">
                    <View className="flex-row items-center gap-1.5 shrink">
                        <Text accessibilityRole="header" className="text-sm font-semibold text-textSecondary shrink">{quest.name}</Text>
                        <InfoButton topic="quests" size={14} />
                    </View>
                    <Text className="text-xs text-textSecondary">{doneSteps} / {quest.steps.length}</Text>
                </View>
                <Text className="text-xs text-textMuted" numberOfLines={2}>{quest.description}</Text>
            </View>
            <ProgressBar value={doneSteps} max={quest.steps.length} size="sm" variant={complete ? "success" : "primary"} />
            <ScrollView className="-mx-2" style={{ height: stepHeight * VISIBLE_STEPS }} nestedScrollEnabled showsVerticalScrollIndicator={false}>
                {steps.map((state, index) => (
                    <StepRow key={state.step.id} {...state} isNext={state === nextStep} onLayout={index === 0 ? onFirstStepLayout : undefined} />
                ))}
            </ScrollView>
            <View className="mt-auto gap-2">
                <CardSection title="Rewards">
                    <QuestRewards rewards={quest.rewards} />
                </CardSection>
                {complete && (
                    <Button
                        title="Claim rewards"
                        fullWidth
                        loading={claiming}
                        onPress={claim}
                    />
                )}
            </View>
        </Card>
    );
}
