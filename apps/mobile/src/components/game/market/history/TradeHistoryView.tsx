import { ActivityIndicator, FlatList, RefreshControl, View, type ListRenderItem } from "react-native";
import type { PlayerTrade } from "@idlerpg/shared";
import { EmptyState } from "@/components/primitives/EmptyState";
import { LoadState } from "@/components/primitives/LoadState";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { useRefresh } from "@/hooks/useRefresh";
import { colors } from "@/theme";
import MarketSearchBar from "../MarketSearchBar";
import { TradeRow } from "./TradeRow";
import { useTradeHistory } from "./useTradeHistory";

const SEARCH_DEBOUNCE_MS = 300;

const tradeKey = (trade: PlayerTrade) => trade.id;
const renderTrade: ListRenderItem<PlayerTrade> = ({ item }) => <TradeRow trade={item} />;
const Separator = () => <View className="h-px bg-border" />;

type TradeHistoryViewProps = {
    search: string;
    onSearchChange: (search: string) => void;
};

export function TradeHistoryView({ search, onSearchChange }: TradeHistoryViewProps) {
    const term = useDebouncedValue(search.trim(), SEARCH_DEBOUNCE_MS);
    const { trades, loading, loadingMore, error, loadMore, refresh } = useTradeHistory(term);
    const { refreshing, onRefresh } = useRefresh(refresh);
    const hasNothingToShow = trades.length === 0 && (loading || error !== null);

    return (
        <View className="flex-1 gap-2">
            <MarketSearchBar search={search} onSearchChange={onSearchChange} />
            {hasNothingToShow ? (
                <LoadState failed={error !== null} errorMessage={error ?? ""} onRetry={onRefresh} />
            ) : (
                <View className="shrink overflow-hidden border border-border rounded-md bg-surface">
                    <FlatList
                        data={trades}
                        showsVerticalScrollIndicator={false}
                        keyExtractor={tradeKey}
                        renderItem={renderTrade}
                        ItemSeparatorComponent={Separator}
                        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
                        onEndReached={loadMore}
                        onEndReachedThreshold={0.5}
                        ListFooterComponent={loadingMore ? <ActivityIndicator color={colors.primary} className="py-3" /> : undefined}
                        ListEmptyComponent={term
                            ? <EmptyState title="No trades match your search" />
                            : <EmptyState title="No trades yet" hint="Items you buy and sell will show up here." />}
                    />
                </View>
            )}
        </View>
    );
}
