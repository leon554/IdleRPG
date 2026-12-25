import { View, Text, FlatList, RefreshControl } from 'react-native'
import { useMemo, useState } from 'react'
import { useStore } from '@/lib/store'
import { loadMarket, marketStore } from '@/stores/market'
import { useRefresh } from '@/hooks/useRefresh'
import { colors } from '@/theme'
import { EmptyState } from '@/components/primitives/EmptyState'
import { Card } from '@/components/primitives/Card'
import type { MarketSideSummary, MarketSummary } from '@idlerpg/shared'
import { ItemIcon } from '../item/ItemIcon'
import { OrderBookModal } from './OrderBookModal'
import { Gold } from '@/components/game/Gold'
import MarketSearchBar from './MarketSearchBar'
import { Button } from '@/components/primitives/Button'
import { FilterButton } from './filters/FilterButton'
import { MarketFilterModal } from './filters/MarketFilterModal'
import { countFilters, filterSummaries, NO_FILTERS, type MarketFilters } from './filters/marketFilters'

const summaryKey = ({ item, rarity }: MarketSummary) => `${item.type}:${item.id}:${rarity.id}`

function PriceCell({ label, side }: { label: string; side: MarketSideSummary | null }) {
    return (
        <View className='w-16 items-start gap-0.5'>
            <Text className='text-[10px] font-semibold uppercase tracking-wider text-textMuted'>{label}</Text>
            {side
                ? <Gold className='text-sm text-textSecondary' amount={side.bestPrice} />
                : <Text className='text-sm text-textMuted'>—</Text>}
        </View>
    )
}

function NoMatches({ searching, filtering, onClearFilters }: { searching: boolean; filtering: boolean; onClearFilters: () => void }) {
    if (filtering) {
        return (
            <View className='items-center pb-6'>
                <EmptyState title={searching ? "No items match your search and filters" : "No items match your filters"} />
                <Button title='Clear filters' variant='secondary' size='sm' className='self-center' onPress={onClearFilters} />
            </View>
        )
    }
    if (searching) return <EmptyState title="No items match your search" />
    return <EmptyState title="No orders yet" hint="Tap + to create an order." />
}

type MarketListingViewProps = {
    search: string
    onSearchChange: (search: string) => void
}

export default function MarketListingView({ search, onSearchChange }: MarketListingViewProps) {
    const summaries = useStore(marketStore, s => s.summaries)
    const [selected, setSelected] = useState<MarketSummary | null>(null)
    const [filters, setFilters] = useState<MarketFilters>(NO_FILTERS)
    const [filtersOpen, setFiltersOpen] = useState(false)
    const activeFilterCount = countFilters(filters)
    const { refreshing, onRefresh } = useRefresh(loadMarket)

    const rows = useMemo(
        () => filterSummaries(summaries, search, filters)
            .sort((a, b) => a.item.name.localeCompare(b.item.name) || b.rarity.tier - a.rarity.tier),
        [summaries, search, filters],
    )

    return (
        <View className="flex-1 gap-2">
            <MarketSearchBar
                search={search}
                onSearchChange={onSearchChange}
                filterButton={<FilterButton activeCount={activeFilterCount} onPress={() => setFiltersOpen(true)} />}
            />
            <View className='shrink overflow-hidden border border-border rounded-md bg-surface'>
                <FlatList
                    data={rows}
                    showsVerticalScrollIndicator={false}
                    keyExtractor={summaryKey}
                    ItemSeparatorComponent={() => <View className="h-px bg-border" />}
                    refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
                    renderItem={({ item: summary }) => (
                        <Card
                            className="p-3 flex-row gap-3 items-center active:bg-surfaceRaised"
                            variant="none"
                            onPress={() => setSelected(summary)}
                        >
                            <ItemIcon item={summary.item} rarity={summary.rarity} size={36}/>
                            <Text className="flex-1 text-textPrimary font-medium" numberOfLines={1}>{summary.item.name}</Text>
                            <PriceCell label='Buy' side={summary.sell} />
                            <PriceCell label='Sell' side={summary.buy} />
                        </Card>
                    )}
                    ListEmptyComponent={
                        <NoMatches searching={search.trim() !== ""} filtering={activeFilterCount > 0} onClearFilters={() => setFilters(NO_FILTERS)} />
                    }
                />
            </View>
            <MarketFilterModal
                visible={filtersOpen}
                filters={filters}
                resultCount={rows.length}
                onChange={setFilters}
                onClose={() => setFiltersOpen(false)}
            />
            {selected && <OrderBookModal item={selected.item} rarity={selected.rarity} onClose={() => setSelected(null)} />}
        </View>
    )
}
