import { Pressable, ScrollView, Text, View, type LayoutChangeEvent } from "react-native";
import { router, type Href } from "expo-router";
import FontAwesome from "@expo/vector-icons/FontAwesome";
import { useCallback, useMemo, useState } from "react";
import { QUESTS, QuestUtils, type QuestCounters, type QuestRow, type QuestStepDef, type StepProgress } from "@idlerpg/shared";
import { Card } from "@/components/primitives/Card";
import { Button } from "@/components/primitives/Button";
import { ProgressBar } from "@/components/primitives/ProgressBar";
import { toast } from "@/components/primitives/Toast";
import { compactToast } from "@/components/primitives/CompactToast";
import { SectionHeading } from "@/components/primitives/SectionHeading";
import { InfoButton } from "@/components/primitives/InfoButton";
import { errorMessage } from "@/lib/api-service-layer/errors";
import { haptics } from "@/lib/haptics";
import { useStore } from "@/lib/store";
import { claimQuest, questStore } from "@/stores/quests";
import { colors } from "@/theme";
import { objectiveRoute } from "./questRoutes";
import { QuestRewards } from "./QuestRewards";

const VISIBLE_STEPS = 4;

function useVisibleRowsHeight(visibleRows: number) {
    const [heights, setHeights] = useState<number[]>([]);

    const onRowLayout = useCallback((index: number) => (e: LayoutChangeEvent) => {
        if (index >= visibleRows) return;
        const height = e.nativeEvent.layout.height;
        setHeights((prev) => {
            if (prev[index] === height) return prev;
            const next = [...prev];
            next[index] = height;
            return next;
        });
    }, [visibleRows]);

    const maxHeight = heights.length ? heights.slice(0, visibleRows).reduce((sum, h) => sum + (h ?? 0), 0) : undefined;

    return { maxHeight, onRowLayout };
}

type StepState = {
    step: QuestStepDef;
    progress: StepProgress;
    done: boolean;
    route: Href | null;
};

function StepRow({ step, progress, done, route, isNext, onLayout }: StepState & { isNext: boolean; onLayout: (e: LayoutChangeEvent) => void }) {
    const count = progress.kind === "level"
        ? `Lv ${progress.current} / ${progress.target}`
        : `${progress.current} / ${progress.target}`;

    return (
        <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${step.name}, ${done ? "done" : count}`}
            accessibilityState={{ disabled: done || !route }}
            disabled={done || !route}
            onPress={() => route && router.push(route)}
            onLayout={onLayout}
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
    const baseline = progress.questInfo.questStartProgress;

    const steps = useMemo<StepState[]>(() => quest.steps.map((step) => {
        const stepProgress = QuestUtils.getStepProgress(step, progress.progress, baseline);
        return { step, progress: stepProgress, done: QuestUtils.isStepComplete(stepProgress), route: objectiveRoute(step.objective) };
    }), [quest, progress.progress, baseline]);

    const doneSteps = steps.filter((s) => s.done).length;
    const complete = doneSteps === steps.length;
    const nextStep = steps.find((s) => !s.done);
    const { maxHeight, onRowLayout } = useVisibleRowsHeight(VISIBLE_STEPS);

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
            <ScrollView style={{ maxHeight }} nestedScrollEnabled showsVerticalScrollIndicator={false}>
                {steps.map((state, index) => (
                    <StepRow key={state.step.id} {...state} isNext={state === nextStep} onLayout={onRowLayout(index)} />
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
