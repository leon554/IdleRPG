import { Fragment, useState } from "react";
import { RefreshControl, ScrollView, Text, View } from "react-native";
import type { LotteryResult } from "@idlerpg/shared";
import { useStore } from "@/lib/store";
import { loadLottery, lotteryStore } from "@/stores/lottery";
import { useRefresh } from "@/hooks/useRefresh";
import { EmptyState } from "@/components/primitives/EmptyState";
import { LoadState } from "@/components/primitives/LoadState";
import { SectionHeading } from "@/components/primitives/SectionHeading";
import { Card } from "@/components/primitives/Card";
import { Gold } from "@/components/game/Gold";
import { colors } from "@/theme";
import { GameDataUtil } from "@/util/game-data-util";
import { CurrentLotteryCard } from "./CurrentLotteryCard";

function LotteryResultRow({ result }: { result: LotteryResult }) {
    return (
        <View className="p-3 flex-row items-center gap-3">
            <View className="flex-1 gap-1">
                <View className="flex-row items-center gap-2">
                    <Text className="text-textPrimary font-medium">Lottery #{result.number}</Text>
                    <Text className="text-textMuted text-[10px] shrink" numberOfLines={1}>
                        Won by {result.winnerName ? GameDataUtil.capitalize(result.winnerName) : "Deleted player"}
                    </Text>
                    {result.wonTopPrize && (
                        <View className="rounded-md bg-primary px-1.5 py-0.5">
                            <Text className="text-onPrimary text-[10px] font-semibold">You won 1st</Text>
                        </View>
                    )}
                </View>
                <Text className="text-textMuted text-[10px]">
                    {result.drawnAt.toLocaleDateString()} · {GameDataUtil.formatCompactNumber(result.totalTickets)} tickets
                    {result.yourTickets > 0 ? ` · You held ${GameDataUtil.formatCompactNumber(result.yourTickets)}` : ""}
                </Text>
            </View>
            <View className="items-end gap-1">
                <Gold prefix="Pool " amount={result.prizePool} className="text-textSecondary text-xs" />
                {result.topPrize !== null && <Gold prefix="1st " amount={result.topPrize} className="text-textMuted text-[10px]" />}
            </View>
        </View>
    );
}

export default function LotteryView() {
    const lottery = useStore(lotteryStore, (s) => s.lottery);
    const status = useStore(lotteryStore, (s) => s.status);
    const { refreshing, onRefresh } = useRefresh(loadLottery);
    const [pageHeight, setPageHeight] = useState(0);

    if (!lottery) return <LoadState failed={status === "error"} errorMessage="Couldn't load the lottery." onRetry={onRefresh} />;

    return (
        <ScrollView
            showsVerticalScrollIndicator={false}
            alwaysBounceVertical
            onLayout={(e) => setPageHeight(e.nativeEvent.layout.height)}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
            contentContainerClassName="gap-2"
            contentContainerStyle={pageHeight > 0 ? { height: pageHeight } : undefined}
        >
            {lottery.current
                ? <CurrentLotteryCard lottery={lottery.current} />
                : <Card><EmptyState title="No lottery is running" hint="A new lottery starts every week." /></Card>}
            <SectionHeading>Recent draws</SectionHeading>
            <View className="shrink overflow-hidden rounded-md border border-border bg-surface">
                {lottery.history.length === 0
                    ? <EmptyState title="No lotteries have been drawn yet" hint="Results appear here after each weekly draw." />
                    : (
                        <ScrollView showsVerticalScrollIndicator={false} bounces={false} nestedScrollEnabled>
                            {lottery.history.map((result, index) => (
                                <Fragment key={result.id}>
                                    {index > 0 && <View className="h-px bg-border" />}
                                    <LotteryResultRow result={result} />
                                </Fragment>
                            ))}
                        </ScrollView>
                    )}
            </View>
        </ScrollView>
    );
}
