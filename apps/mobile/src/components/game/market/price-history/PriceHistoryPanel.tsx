import { memo, useCallback, useState } from "react";
import { ActivityIndicator, RefreshControl, View, Text } from "react-native";
import { useRefresh } from "@/hooks/useRefresh";
import { colors } from "@/theme";
import { RARITIES, RarityId, type PriceRange } from "@idlerpg/shared";
import { SegmentedControl } from "@/components/primitives/SegmentedControl";
import { SwipeTabsIgnore } from "@/components/primitives/SwipeableTabs";
import { type ItemRef } from "@/util/items";
import { usePriceHistory } from "./usePriceHistory";
import { PriceSummary } from "./PriceSummary";
import { PriceLineChart } from "./PriceLineChart";
import { PriceRangeStats } from "./PriceRangeStats";
import { PriceHistorySkeleton } from "./PriceHistorySkeleton";
import { PriceHistoryMessage } from "./PriceHistoryMessage";
import { formatNoTradesMessage } from "./format";
import { CONTENT_BOX } from "./styles";
import useRecentTrades from "./useRecentTrades";
import { Pill } from "../Pill";
import { Card } from "@/components/primitives/Card";
import { ItemIcon } from "../../item/ItemIcon";
import { GameDataUtil } from "@/util/game-data-util";
import { Gold } from "../../Gold";
import { ModalScrollView } from "@/components/primitives/ModalScroll";
import { EmptyState } from "@/components/primitives/EmptyState";

const RANGE_OPTIONS: { value: PriceRange; label: string }[] = [
    { value: "24h", label: "24h" },
    { value: "7d", label: "7d" },
    { value: "30d", label: "30d" },
    { value: "all", label: "All" },
];

const DEFAULT_RANGE: PriceRange = "7d";

type PriceHistoryPanelProps = {
    item: ItemRef & { name?: string };
    rarityId: string;
};

export const PriceHistoryPanel = memo(function PriceHistoryPanel({ item, rarityId }: PriceHistoryPanelProps) {
    const [range, setRange] = useState<PriceRange>(DEFAULT_RANGE);
    const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
    const { history, loading, error, refresh: refreshHistory } = usePriceHistory(item, rarityId, range);
    const { trades, loading: tradesLoading, refresh: refreshTrades } = useRecentTrades(item, rarityId)
    const refreshAll = useCallback(() => Promise.all([refreshHistory(), refreshTrades()]), [refreshHistory, refreshTrades]);
    const { refreshing, onRefresh } = useRefresh(refreshAll);
    const selectedPoint = history && selectedIndex !== null ? history.points[selectedIndex] ?? null : null;

    function renderContent() {
        if (error) {
            return <PriceHistoryMessage message={error} tone="error" />;
        }

        if (!history) {
            return <PriceHistorySkeleton />;
        }

        if (history.points.length === 0) {
            return <PriceHistoryMessage message={formatNoTradesMessage(history.range)} />;
        }

        return (
            <View className={loading ? `${CONTENT_BOX} opacity-50` : CONTENT_BOX}>
                <PriceSummary points={history.points} range={history.range} bucketMs={history.bucketMs} selected={selectedPoint} />
                <SwipeTabsIgnore>
                    <PriceLineChart history={history} selectedIndex={selectedIndex} onSelect={setSelectedIndex} />
                </SwipeTabsIgnore>
                <PriceRangeStats points={history.points} />
            </View>
        );
    }

    return (
        <ModalScrollView
            showsVerticalScrollIndicator={false}
            contentContainerClassName="gap-2 pb-2"
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
        >
            <SegmentedControl options={RANGE_OPTIONS} value={range} onChange={setRange} />
            {renderContent()}
            <Text className="text-textSecondary text-sm font-medium">Recent Trades</Text>
            {trades.length === 0 && tradesLoading ? (
                <ActivityIndicator color={colors.primary} className="mt-6" />
            ) : trades.length === 0 ? (
                <EmptyState title="No recent trades yet" />
            ) : (
                <View className="rounded-md border border-border bg-surfaceRaised">
                    {trades.map((trade, i) => (
                        <View key={trade.id}>
                            {i > 0 && <View className="h-px bg-border" />}
                            <Card className="p-3 flex-row gap-3 justify-between items-center" variant="none">
                                <View className="flex-row gap-3 shrink items-center">
                                    <ItemIcon
                                        item={item}
                                        rarity={{ color: RARITIES[trade.rarityId as RarityId].color }}
                                        size={36}
                                    />
                                    <View className="gap-1 shrink">
                                        <View className="flex-row items-center gap-1.5">
                                            <Text className="text-textPrimary font-medium shrink" numberOfLines={1}>
                                                {item.name ?? item.id}
                                            </Text>
                                            <Text className="text-textMuted text-[10px] font-semibold leading-none mt-[2px]">
                                                {GameDataUtil.formatDateTime(trade.tradedAt ?? new Date())}
                                            </Text>
                                        </View>
                                        <Text className="text-textMuted text-[10px] font-semibold leading-none" numberOfLines={1}>
                                            Seller: {trade.sellerUsername ?? "Unknown"} · Buyer: {trade.buyerUsername ?? "Unknown"}
                                        </Text> 
                                    </View>
                                </View>
                                <View className="flex-row justify-end items-center gap-1.5">
                                    {trade.wasPrivate && <Pill label="Private" onRaised />}
                                    <Text className="text-textMuted text-[10px] font-semibold leading-none" numberOfLines={1}>
                                        {GameDataUtil.formatCompactNumber(trade.quantity)} x
                                    </Text> 
                                    <Gold
                                        prefix=""
                                        amount={trade.unitPrice}
                                        className="text-textPrimary text-xs font-semibold leading-none"
                                    />
                                </View>
                            </Card>
                        </View>
                    ))}
                </View>
            )}
        </ModalScrollView>
    );
});
