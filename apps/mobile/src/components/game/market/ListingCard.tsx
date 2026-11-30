import { ActiveListing } from '@idlerpg/shared'
import { View, Text, FlatList} from 'react-native'
import { Card } from '@/components/primitives/Card'
import { ItemRef } from '../item/itemImages'
import { ItemIcon } from '../item/ItemIcon'
import { GameDataUtil } from '@/util/game-data-util'

interface Props{
    listings: ActiveListing[]
    selectListing: (ActiveListing: ActiveListing) => void
}
export default function ListingCard({listings, selectListing}: Props) {
    return (
        <FlatList
            data={listings}
            showsVerticalScrollIndicator={false}
            keyExtractor={(listing) => listing.id}
            ItemSeparatorComponent={() => <View className="h-2" />}
            renderItem={({ item }) => (
                <Card 
                    className="p-3 flex-row gap-3 justify-between items-center"
                    onPress={() => selectListing(item)}
                >
                    <View className="flex-row gap-3">
                        <ItemIcon item={item.resource ? { type: "resource", id: item.resource.id} : { type: "equipment", id: item.equipment.id}} rarity={item.rarity} size={36}/>
                        <View className="gap-0.5">
                            <Text className="text-textPrimary font-medium">
                                {item.resource ? item.resource.itemName : item.equipment.name}
                            </Text>
                            <Text className="text-textMuted text-xs">
                                x{GameDataUtil.formatCompactNumber(item.quantity)}
                            </Text>
                        </View>
                    </View>
                    <Text className="text-textMuted">
                        Unit Price: ${item.unitPrice}
                    </Text>
                </Card>
            )}
        />
    )
}