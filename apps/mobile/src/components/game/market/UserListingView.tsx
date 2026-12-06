import { View, Text, FlatList } from 'react-native'
import { useState } from 'react'
import { useStore } from '@/lib/store'
import { cancelListing, marketStore } from '@/stores/market'
import { Card } from '@/components/primitives/Card'
import { ActiveListing } from '@idlerpg/shared'
import { ItemIcon } from '../item/ItemIcon'
import { GameDataUtil } from '@/util/game-data-util'
import { Gold } from '@/components/game/Gold'
import { Modal } from '@/components/primitives/Modal'
import { Button } from '@/components/primitives/Button'
import { toast } from '@/components/primitives/Toast'
import { errorMessage } from '@/lib/api-service-layer/errors'
import { itemNameOf, itemRefOf } from '@/util/items'

export default function UserListingView() {
    const userListings = useStore(marketStore, s => s.myListings)
    const status = useStore(marketStore, s => s.status)

    const [selectedListing, setSelectedListing] = useState<ActiveListing | null>(null)

    async function deleteListing(listingId: string) {
        try {
            await cancelListing(listingId)
            toast.success("Success")
        } catch (error) {
            toast.error(errorMessage(error))
        }finally{
            setSelectedListing(null)
        }
    }

    return (
        <View className="flex-1">
            <View className='bg-surface border border-border rounded-md'>
                <FlatList
                    data={userListings}
                    showsVerticalScrollIndicator={false}
                    keyExtractor={(listing) => listing.id}
                    renderItem={({ item }) => (
                        <Card 
                            className="p-3 flex-row gap-3 items-center border-t border-border"
                            variant='none'
                            onPress={() => setSelectedListing(item)}
                        >
                            <ItemIcon item={itemRefOf(item)} rarity={item.rarity} size={36}/>
                            <View className='gap-1'>
                                <View className='flex-row gap-2'>
                                    <Text className="text-textPrimary font-medium">{itemNameOf(item)}</Text>
                                    <View className="justify-center rounded-md bg-surfaceRaised px-1">
                                        <Text className="text-textMuted text-[10px] font-semibold leading-none text-center tracking-wider">{item.orderType.toLocaleUpperCase()}</Text>
                                    </View>
                                </View>
                                <View className='flex-row flex-wrap items-center'>
                                    <Gold className='text-[10px] tracking-wider text-textMuted' prefix="Unit Price: " amount={item.unitPrice} suffix=" | " />
                                    <Text className="text-[10px] tracking-wider text-textMuted">
                                        Amt: {GameDataUtil.formatCompactNumber(item.quantity)} | Expires In: {GameDataUtil.formatDurationToHours((new Date(item.expiresAt)).getTime() - Date.now())}
                                    </Text>
                                </View>
                            </View>
                        </Card>
                    )}
                />
            </View>
           {selectedListing && 
            <Modal visible={selectedListing != null} onClose={() => setSelectedListing(null)}>
                <View className='gap-3'>
                    <View className='flex-row gap-3'>
                        <ItemIcon item={itemRefOf(selectedListing)} rarity={selectedListing.rarity} size={36}/>
                        <View className='gap-1'>
                            <View className='flex-row gap-2'>
                                <Text className="text-textPrimary">{itemNameOf(selectedListing)}</Text>
                                <View className="justify-center rounded-md bg-surfaceRaised px-1">
                                    <Text className="text-textMuted text-xs text-center">{selectedListing.orderType.toLocaleUpperCase()}</Text>
                                </View>
                            </View>
                            <View className='flex-row flex-wrap items-center'>
                                <Gold prefix="Unit Price: " amount={selectedListing.unitPrice} exact suffix=" | " />
                                <Text className="text-textMuted text-xs">
                                    Amt: {selectedListing.quantity} | Expires In: {GameDataUtil.formatDuration((new Date(selectedListing.expiresAt)).getTime() - Date.now())}
                                </Text>
                            </View>
                        </View>
                    </View>
                    <Button
                        title='Cancel Listing'
                        size='sm'
                        fullWidth
                        loading={status == "loading"}
                        onPress={() => deleteListing(selectedListing.id)}
                    />
                </View>
            </Modal>}
        </View>
    )
}