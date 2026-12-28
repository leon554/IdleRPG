import { useMemo, useState } from "react";
import { ActivityIndicator, FlatList, RefreshControl, View, type ListRenderItem } from "react-native";
import type { PlayerTrade } from "@idlerpg/shared";
import { EmptyState } from "@/components/primitives/EmptyState";
import { LoadState } from "@/components/primitives/LoadState";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { useRefresh } from "@/hooks/useRefresh";
import { colors } from "@/theme";
import MarketSearchBar from "../MarketSearchBar";
import { FilterButton } from "../filters/FilterButton";
import { MarketFilterModal } from "../filters/MarketFilterModal";
import { countFilters, NO_FILTERS, type MarketFilters } from "../filters/marketFilters";
import { NoMatches } from "../filters/NoMatches";
import { TradeRow } from "./TradeRow";
import { useTradeHistory } from "./useTradeHistory";

const QUERY_DEBOUNCE_MS = 300;

const tradeKey = (trade: PlayerTrade) => trade.id;
const renderTrade: ListRenderItem<PlayerTrade> = ({ item }) => <TradeRow trade={item} />;
const Separator = () => <View className="h-px bg-border" />;

type TradeHistoryViewProps = {
    search: string;
    onSearchChange: (search: string) => void;
};

export function TradeHistoryView({ search, onSearchChange }: TradeHistoryViewProps) {
    const [filters, setFilters] = useState<MarketFilters>(NO_FILTERS);
    const [filtersOpen, setFiltersOpen] = useState(false);
    const term = search.trim();
    const query = useDebouncedValue(useMemo(() => ({ search: term, ...filters }), [term, filters]), QUERY_DEBOUNCE_MS);
    const { trades, loading, loadingMore, error, loadMore, refresh } = useTradeHistory(query);
    const { refreshing, onRefresh } = useRefresh(refresh);
    const hasNothingToShow = trades.length === 0 && (loading || error !== null);

    return (
        <View className="flex-1 gap-2">
            <MarketSearchBar
                search={search}
                onSearchChange={onSearchChange}
                filterButton={<FilterButton activeCount={countFilters(filters)} onPress={() => setFiltersOpen(true)} />}
            />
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
                        ListEmptyComponent={
                            <NoMatches
                                searching={query.search !== ""}
                                filtering={countFilters(query) > 0}
                                onClearFilters={() => setFilters(NO_FILTERS)}
                                fallback={<EmptyState title="No trades yet" hint="Items you buy and sell will show up here." />}
                            />
                        }
                    />
                </View>
            )}
            <MarketFilterModal
                visible={filtersOpen}
                filters={filters}
                submitLabel="Show trades"
                onChange={setFilters}
                onClose={() => setFiltersOpen(false)}
            />
        </View>
    );
}
