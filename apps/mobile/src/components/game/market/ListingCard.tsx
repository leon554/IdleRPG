import { ActiveListing } from '@idlerpg/shared'
import { memo } from 'react'
import { View, Text, RefreshControl } from 'react-native'
import { colors } from '@/theme'
import { ModalFlatList } from '@/components/primitives/ModalScroll'
import { Card } from '@/components/primitives/Card'
import { EmptyState } from '@/components/primitives/EmptyState'
import { ItemIcon } from '../item/ItemIcon'
import { GameDataUtil } from '@/util/game-data-util'
import { useAuth } from '@/providers/AuthProvider'
import { toast } from '@/components/primitives/Toast'
import { Gold } from "@/components/game/Gold";
import { itemNameOf, itemRefOf } from "@/util/items"
import { Pill } from "./Pill"

interface Props{
    listings: ActiveListing[]
    selectListing: (ActiveListing: ActiveListing) => void
    refreshing: boolean
    onRefresh: () => void
}

function ListingCard({listings, selectListing, refreshing, onRefresh}: Props) {
    const auth = useAuth()

    function chooseListing(listing: ActiveListing){
        if(listing.userId == auth.user?.id){
            toast.warning("You can't trade with your own order.")
            return
        }
        selectListing(listing)
    }
    
    return (
        <ModalFlatList
            data={listings}
            showsVerticalScrollIndicator={false}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
            contentContainerClassName="rounded-md border border-border bg-surfaceRaised"
            keyExtractor={(listing) => listing.id}
            ItemSeparatorComponent={() => <View className="h-px bg-border" />}
            renderItem={({ item }) => (
                <Card 
                    className="p-3 flex-row gap-3 justify-between items-center"
                    variant="none"
                    onPress={() => chooseListing(item)}
                >
                    <View className="flex-row gap-3">
                        <ItemIcon item={itemRefOf(item)} rarity={item.rarity} size={36}/>
                        <View className="gap-1">
                            <View className='flex-row gap-2 items-center'>
                                <Text className="text-textPrimary font-medium">
                                    {itemNameOf(item)}
                                </Text>
                                <Text className="text-textMuted text-xs font-medium">
                                    {item.userName}
                                </Text>
                            </View>
                            <View className='flex-row gap-2 items-center'>
                                {item.targetUserId && <Pill label="Private" onRaised />}
                                <Text className="text-textMuted text-[10px] font-semibold leading-none">
                                    ×{GameDataUtil.formatCompactNumber(item.quantity)}
                                </Text>
                            </View>
                        </View>
                    </View>
                    <Gold
                        prefix="Each "
                        amount={item.unitPrice}
                        className="text-textPrimary text-xs font-semibold leading-none"
                    />
                </Card>
            )}
            ListEmptyComponent={<EmptyState title="No orders yet" />}
        />
    )
}

export default memo(ListingCard)
