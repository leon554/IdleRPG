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
import { useAuth } from '@/providers/AuthProvider'

export default function UserListingView() {
    const auth = useAuth()

    const listings = useStore(marketStore, s => s.listings)
    const userListings = useMemo(() => listings.filter(l => l.userId == auth.user?.id), [listings]) 

    const [selectedItem, setSelectedItem] = useState<string | null>(null)

    function extractName(input: ActiveListing){
        if(input.resource){
            return input.resource.itemName
        }else{
            return input.equipment.name
        }
    }

    function getAvgSell(input: ActiveListing[]){ 
        return GameDataUtil.formatCompactNumber(input.filter(i => i.orderType == "sell").reduce((a, b) => a + b.unitPrice, 0))
    }

    return (
        <View className="flex-1">
            <FlatList
                data={userListings}
                showsVerticalScrollIndicator={false}
                keyExtractor={(listing) => listing.id}
                ItemSeparatorComponent={() => <View className="h-2" />}
                renderItem={({ item }) => (
                    <Card 
                        className="p-3 flex-row gap-3 items-center"
                        onPress={() => {}}
                    >
                        <ItemIcon item={item.resource ? { type: "resource", id: item.resource.id} : { type: "equipment", id: item.equipment.id}} rarity={item.rarity} size={36}/>
                        <View>
                            <Text className="text-textPrimary">{extractName(item)}</Text>
                            <Text className="text-textMuted text-xs">
                                Unit Price: ${item.unitPrice} |
                                Amt: {item.quantity} | 
                                 Expires In: {GameDataUtil.formatDuration((new Date(item.expiresAt)).getTime() - Date.now())}
                            </Text>
                        </View>
                    </Card>
                )}
            />
           
        </View>
    )
}