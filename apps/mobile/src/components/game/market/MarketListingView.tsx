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
import MarketStatsLine from './MarketStatsLine'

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

type MarketListingViewProps = {
    search: string
    onSearchChange: (search: string) => void
}

export default function MarketListingView({ search, onSearchChange }: MarketListingViewProps) {
    const summaries = useStore(marketStore, s => s.summaries)
    const [selected, setSelected] = useState<MarketSummary | null>(null)
    const { refreshing, onRefresh } = useRefresh(loadMarket)

    const rows = useMemo(() => {
        const term = search.trim().toLowerCase()
        return summaries
            .filter(s => s.item.name.toLowerCase().includes(term))
            .sort((a, b) => a.item.name.localeCompare(b.item.name) || b.rarity.tier - a.rarity.tier)
    }, [summaries, search])

    return (
        <View className="flex-1 gap-2">
            <MarketSearchBar search={search} onSearchChange={onSearchChange} />
            <MarketStatsLine/>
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
                    ListEmptyComponent={<EmptyState title={search.trim() ? "No items match your search" : "No orders yet"} hint={search.trim() ? undefined : "Tap + to create an order."} />}
                />
            </View>
            {selected && <OrderBookModal item={selected.item} rarity={selected.rarity} onClose={() => setSelected(null)} />}
        </View>
    )
}
