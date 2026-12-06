import { ActiveListing } from '@idlerpg/shared'
import { View, Text, FlatList} from 'react-native'
import { Card } from '@/components/primitives/Card'
import { ItemIcon } from '../item/ItemIcon'
import { GameDataUtil } from '@/util/game-data-util'
import { useAuth } from '@/providers/AuthProvider'
import { toast } from '@/components/primitives/Toast'
import { Gold } from "@/components/game/Gold";

interface Props{
    listings: ActiveListing[]
    selectListing: (ActiveListing: ActiveListing) => void
}
export default function ListingCard({listings, selectListing}: Props) {
    const auth = useAuth()

    function chooseListing(listing: ActiveListing){
        if(listing.userId == auth.user?.id){
            toast.warning("Can't buy or sell your own listings")
            return
        }
        selectListing(listing)
    }
    
    return (
        <FlatList
            data={listings}
            showsVerticalScrollIndicator={false}
            keyExtractor={(listing) => listing.id}
            ItemSeparatorComponent={() => <View className="h-2" />}
            renderItem={({ item }) => (
                <Card 
                    className="p-3 flex-row gap-3 justify-between items-center"
                    onPress={() => chooseListing(item)}
                >
                    <View className="flex-row gap-3">
                        <ItemIcon item={item.resource ? { type: "resource", id: item.resource.id} : { type: "equipment", id: item.equipment.id}} rarity={item.rarity} size={36}/>
                        <View className="gap-1">
                            <View className='flex-row gap-2'>
                                <Text className="text-textPrimary font-medium">
                                    {item.resource ? item.resource.itemName : item.equipment.name}
                                </Text>
                                <Text className="text-textMuted text-xs font-medium">
                                    {item.userName}
                                </Text>
                            </View>
                            <Text className="text-textMuted text-[10px] font-semibold leading-none">
                                x{GameDataUtil.formatCompactNumber(item.quantity)}
                            </Text>
                        </View>
                    </View>
                    <Gold 
                        amount={item.unitPrice} 
                        className="text-textPrimary text-xs font-semibold leading-none" 
                    />
                </Card>
            )}
            ListEmptyComponent={
                <Card >
                    <Text className='text-text text-textMuted'>
                        No active listings
                    </Text>
                </Card>
            }
        />
    )
}