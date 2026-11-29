import { View, Text, FlatList } from 'react-native'
import React, { useMemo, useState } from 'react'
import { useStore } from '@/lib/store'
import { marketStore } from '@/stores/market'
import { Card } from '@/components/primitives/Card'
import { ActiveListing } from '@idlerpg/shared'
import { ItemIcon } from '../item/ItemIcon'
import { ItemRef } from '../item/itemImages'
import { GameDataUtil } from '@/util/game-data-util'
import { OrderBookModal } from './OrderBookModal'

export default function MarketListingView() {
    const listings = useStore(marketStore, s => s.listings)
    const groupedListings = useMemo(() => Object.groupBy(listings, l => l.equipment ? l.equipment.id + l.rarity.id : l.resource.id + l.rarity.id), [listings]) 

    const [selectedItem, setSelectedItem] = useState<string | null>(null)
    const selectedListings = selectedItem ? groupedListings[selectedItem] : undefined

    function extractName(input: ActiveListing[]){
        if(input[0].resource){
            return input[0].resource.itemName
        }else{
            return input[0].equipment.name
        }
    }

    function getItemIcon(input: ActiveListing[]): ItemRef{
        if(input[0].resource){
            return { type: "resource", id: input[0].resource.id}
        }else{
            return { type: "equipment", id: input[0].equipment.id}
        }
    }

    function getAvgSell(input: ActiveListing[]){ 
        return GameDataUtil.formatCompactNumber(input.filter(i => i.orderType == "sell").reduce((a, b) => a + b.unitPrice, 0))
    }

    return (
        <View className="flex-1">
            <FlatList
                data={Object.values(groupedListings).filter(v => v !== undefined)}
                showsVerticalScrollIndicator={false}
                keyExtractor={(listing) => listing[0].id}
                ItemSeparatorComponent={() => <View className="h-2" />}
                renderItem={({ item }) => (
                    <Card 
                        className="p-3 flex-row gap-3"
                        onPress={() => setSelectedItem(item[0].equipment ? item[0].equipment.id + item[0].rarity.id : item[0].resource.id + item[0].rarity.id)}
                    >
                        <ItemIcon item={getItemIcon(item)} rarity={item[0].rarity} size={36}/>
                        <View>
                            <Text className="text-textPrimary">{extractName(item)}</Text>
                            <Text className="text-textMuted text-xs">
                                Avg Price: {getAvgSell(item)} 
                            </Text>
                        </View>
                    </Card>
                )}
            />
            {selectedListings && <OrderBookModal listings={selectedListings} onClose={() => setSelectedItem(null)} />}
        </View>
    )
}