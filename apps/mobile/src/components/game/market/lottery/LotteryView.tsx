import { FlatList, RefreshControl, Text, View } from "react-native";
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

    if (!lottery) return <LoadState failed={status === "error"} errorMessage="Couldn't load the lottery." onRetry={onRefresh} />;

    return (
        <FlatList
            data={lottery.history}
            keyExtractor={(result) => result.id}
            showsVerticalScrollIndicator={false}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
            contentContainerClassName="gap-2"
            ListHeaderComponent={
                <View className="gap-2">
                    {lottery.current
                        ? <CurrentLotteryCard lottery={lottery.current} />
                        : <Card><EmptyState title="No lottery is running" hint="A new lottery starts every week." /></Card>}
                    <SectionHeading>Recent draws</SectionHeading>
                </View>
            }
            renderItem={({ item }) => <Card variant="default" className="p-0"><LotteryResultRow result={item} /></Card>}
            ListEmptyComponent={<EmptyState title="No lotteries have been drawn yet" />}
        />
    );
}
