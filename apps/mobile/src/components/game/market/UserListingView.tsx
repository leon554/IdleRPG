import { View, Text, FlatList, RefreshControl } from 'react-native'
import { useMemo, useState } from 'react'
import MarketSearchBar from './MarketSearchBar'
import { useStore } from '@/lib/store'
import { cancelListing, loadMarket, marketStore } from '@/stores/market'
import { Card } from '@/components/primitives/Card'
import { ActiveListing } from '@idlerpg/shared'
import { ItemIcon } from '../item/ItemIcon'
import { GameDataUtil } from '@/util/game-data-util'
import { Gold } from '@/components/game/Gold'
import { Modal, ModalFooter } from '@/components/primitives/Modal'
import { Button } from '@/components/primitives/Button'
import { toast } from '@/components/primitives/Toast'
import { EmptyState } from '@/components/primitives/EmptyState'
import { errorMessage } from '@/lib/api-service-layer/errors'
import { itemNameOf, itemRefOf } from '@/util/items'
import { useRefresh } from '@/hooks/useRefresh'
import { colors } from '@/theme'

const expiresIn = (listing: ActiveListing) =>
    GameDataUtil.formatDuration(new Date(listing.expiresAt).getTime() - Date.now(), true)

function OrderTypeBadge({ listing }: { listing: ActiveListing }) {
    return (
        <View className="justify-center rounded-md bg-surfaceRaised px-1.5 py-0.5">
            <Text className="text-textMuted text-[10px] font-semibold">{listing.orderType === "buy" ? "Buy" : "Sell"}</Text>
        </View>
    )
}

type UserListingViewProps = {
    search: string
    onSearchChange: (search: string) => void
}

export default function UserListingView({ search, onSearchChange }: UserListingViewProps) {
    const userListings = useStore(marketStore, s => s.myListings)
    const status = useStore(marketStore, s => s.status)
    const { refreshing, onRefresh } = useRefresh(loadMarket)
    const term = search.trim().toLowerCase()
    const listings = useMemo(
        () => userListings.filter(listing => itemNameOf(listing).toLowerCase().includes(term)),
        [userListings, term],
    )

    const [selectedListing, setSelectedListing] = useState<ActiveListing | null>(null)

    async function cancelOrder(listing: ActiveListing) {
        try {
            await cancelListing(listing.id)
            toast.success(`Cancelled ${listing.orderType} order for ${itemNameOf(listing)}`)
        } catch (error) {
            toast.error(errorMessage(error))
        } finally {
            setSelectedListing(null)
        }
    }

    return (
        <View className="flex-1 gap-2">
            <MarketSearchBar search={search} onSearchChange={onSearchChange} />
            <View className='shrink overflow-hidden bg-surface border border-border rounded-md'>
                <FlatList
                    data={listings}
                    showsVerticalScrollIndicator={false}
                    keyExtractor={(listing) => listing.id}
                    ItemSeparatorComponent={() => <View className="h-px bg-border" />}
                    refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
                    renderItem={({ item }) => (
                        <Card
                            className="p-3 flex-row gap-3 items-center active:bg-surfaceRaised"
                            variant='none'
                            onPress={() => setSelectedListing(item)}
                        >
                            <ItemIcon item={itemRefOf(item)} rarity={item.rarity} size={36}/>
                            <View className='gap-1 flex-1'>
                                <View className='flex-row gap-2 items-center'>
                                    <Text className="text-textPrimary font-medium shrink" numberOfLines={1}>{itemNameOf(item)}</Text>
                                    <OrderTypeBadge listing={item} />
                                </View>
                                <View className='flex-row flex-wrap items-center'>
                                    <Gold className='text-[10px] text-textMuted' prefix="Each " amount={item.unitPrice} />
                                    <Text className="text-[10px] text-textMuted">
                                        {` · ×${GameDataUtil.formatCompactNumber(item.quantity)} · Expires in ${expiresIn(item)}`}
                                    </Text>
                                </View>
                            </View>
                        </Card>
                    )}
                    ListEmptyComponent={term
                        ? <EmptyState title="No orders match your search" />
                        : <EmptyState title="You have no open orders" hint="Tap + to buy or sell items." />}
                />
            </View>
            {selectedListing &&
                <Modal visible onClose={() => setSelectedListing(null)} title="Your order" className='gap-3'>
                    <View className='flex-row gap-3 items-center'>
                        <ItemIcon item={itemRefOf(selectedListing)} rarity={selectedListing.rarity} size={36}/>
                        <View className='gap-1 flex-1'>
                            <View className='flex-row gap-2 items-center'>
                                <Text className="text-textPrimary font-medium shrink" numberOfLines={1}>{itemNameOf(selectedListing)}</Text>
                                <OrderTypeBadge listing={selectedListing} />
                            </View>
                            <View className='flex-row flex-wrap items-center'>
                                <Gold prefix="Each " amount={selectedListing.unitPrice} exact className='text-xs text-textMuted' />
                                <Text className="text-textMuted text-xs">
                                    {` · ×${selectedListing.quantity.toLocaleString()} · Expires in ${expiresIn(selectedListing)}`}
                                </Text>
                            </View>
                        </View>
                    </View>
                    <ModalFooter>
                        <Button
                            title='Cancel order'
                            size='sm'
                            variant='secondary'
                            fullWidth
                            loading={status == "loading"}
                            onPress={() => cancelOrder(selectedListing)}
                        />
                    </ModalFooter>
                </Modal>}
        </View>
    )
}
