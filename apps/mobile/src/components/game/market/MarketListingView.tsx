import { View, Text, FlatList } from 'react-native'
import { useMemo, useState } from 'react'
import { useStore } from '@/lib/store'
import { marketStore } from '@/stores/market'
import { Card } from '@/components/primitives/Card'
import type { MarketSideSummary, MarketSummary } from '@idlerpg/shared'
import { ItemIcon } from '../item/ItemIcon'
import { OrderBookModal } from './OrderBookModal'
import { Gold } from '@/components/game/Gold'
import { TextBox } from '@/components/primitives/TextBox'
import MarketStatsCard from './MarketStatsCard'

const summaryKey = ({ item, rarity }: MarketSummary) => `${item.type}:${item.id}:${rarity.id}`

function BestPrice({ side, label }: { side: MarketSideSummary | null; label: string }) {
    if (!side) return <Text className="text-textMuted text-[10px] tracking-wider">{label}—</Text>
    return <Gold className='text-[10px] tracking-wider text-textMuted' prefix={label} amount={side.bestPrice} />
}

export default function MarketListingView() {
    const summaries = useStore(marketStore, s => s.summaries)
    const [selected, setSelected] = useState<MarketSummary | null>(null)
    const [search, setSearch] = useState("")

    const rows = useMemo(() => {
        const term = search.trim().toLowerCase()
        return summaries
            .filter(s => s.item.name.toLowerCase().includes(term))
            .sort((a, b) => a.item.name.localeCompare(b.item.name) || b.rarity.tier - a.rarity.tier)
    }, [summaries, search])

    return (
        <View className="flex-1 gap-2">
            <TextBox
                placeholder='Search...'
                value={search}
                onChangeText={v => setSearch(v)}
            />
            <MarketStatsCard/>
            <View className='shrink overflow-hidden border border-border rounded-md bg-surface'>
                <FlatList
                    data={rows}
                    showsVerticalScrollIndicator={false}
                    keyExtractor={summaryKey}
                    renderItem={({ item: summary }) => (
                        <Card
                            className="p-3 flex-row gap-3 border-t border-border"
                            variant="none"
                            onPress={() => setSelected(summary)}
                        >
                            <ItemIcon item={summary.item} rarity={summary.rarity} size={36}/>
                            <View className='gap-0.5'>
                                <Text className="text-textPrimary font-medium">{summary.item.name}</Text>
                                <View className="flex-row flex-wrap items-center">
                                    <BestPrice side={summary.sell} label="Lowest Sell: " />
                                    <Text className="text-textMuted text-xs"> | </Text>
                                    <BestPrice side={summary.buy} label="Highest Buy: " />
                                </View>
                            </View>
                        </Card>
                    )}
                    ListEmptyComponent={
                        <Card >
                            <Text className='text-textMuted'>
                                No matching listings found
                            </Text>
                        </Card>
                    }
                />
            </View>
            {selected && <OrderBookModal item={selected.item} rarity={selected.rarity} onClose={() => setSelected(null)} />}
        </View>
    )
}
