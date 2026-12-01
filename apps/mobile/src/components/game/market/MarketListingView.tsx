import { View, Text, FlatList } from 'react-native'
import { useMemo, useState } from 'react'
import { useStore } from '@/lib/store'
import { marketStore } from '@/stores/market'
import { Card } from '@/components/primitives/Card'
import { ActiveListing } from '@idlerpg/shared'
import { ItemIcon } from '../item/ItemIcon'
import { ItemRef } from '../item/itemImages'
import { GameDataUtil } from '@/util/game-data-util'
import { OrderBookModal } from './OrderBookModal'
import { Gold } from '@/components/game/Gold'
import { TextBox } from '@/components/primitives/TextBox'

export default function MarketListingView() {
    const listings = useStore(marketStore, s => s.listings)
    const groupedListings = useMemo(() => Object.groupBy(listings, l => l.equipment ? l.equipment.id + l.rarity.id : l.resource.id + l.rarity.id), [listings]) 

    const [selectedItem, setSelectedItem] = useState<string | null>(null)
    const selectedListings = selectedItem ? groupedListings[selectedItem] : undefined
    const [search, setSearch] = useState("")

    function extractName(input: ActiveListing[]){
        return input[0].resource ? input[0].resource.itemName : input[0].equipment.name
    }

    function getItemIcon(input: ActiveListing[]): ItemRef{
        return input[0].resource ? { type: "resource", id: input[0].resource.id} :{ type: "equipment", id: input[0].equipment.id}
    }

    function avgPrice(input: ActiveListing[], side: ActiveListing["orderType"], label: string){
        const orders = input.filter(i => i.orderType === side)
        if (orders.length === 0) return <Text className="text-textMuted text-[10px] tracking-wider">{label}—</Text>
        return <Gold className='text-[10px] tracking-wider text-textMuted' prefix={label} amount={orders.reduce((a, b) => a + b.unitPrice, 0) / orders.length} />
    }

    const rows = useMemo(() => {
        const term = search.trim().toLowerCase()
        return Object.values(groupedListings)
            .filter((v): v is ActiveListing[] => v !== undefined)
            .filter(v => extractName(v).toLowerCase().includes(term))
            .sort((a, b) => extractName(a).localeCompare(extractName(b)) || b[0].rarity.tier - a[0].rarity.tier)
    }, [groupedListings, search])

    return (
        <View className="flex-1 gap-2">
            <TextBox
                placeholder='Search...'
                value={search}
                onChangeText={v => setSearch(v)}
            />
            <View className='border border-border rounded-md bg-surface'>
                <FlatList
                    data={rows}
                    showsVerticalScrollIndicator={false}
                    keyExtractor={(listing) => listing[0].id}
                    renderItem={({ item }) => (
                        <Card 
                            className="p-3 flex-row gap-3 border-t border-border"
                            variant="none"
                            onPress={() => setSelectedItem(item[0].equipment ? item[0].equipment.id + item[0].rarity.id : item[0].resource.id + item[0].rarity.id)}
                        >
                            <ItemIcon item={getItemIcon(item)} rarity={item[0].rarity} size={36}/>
                            <View className='gap-0.5'>
                                <Text className="text-textPrimary font-medium">{extractName(item)}</Text>
                                <View className="flex-row flex-wrap items-center">
                                    {avgPrice(item, "sell", "Avg Sell: ")}
                                    <Text className="text-textMuted text-xs"> | </Text>
                                    {avgPrice(item, "buy", "Avg Buy: ")}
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
            {selectedListings && <OrderBookModal listings={selectedListings} onClose={() => setSelectedItem(null)} />}
        </View>
    )
}