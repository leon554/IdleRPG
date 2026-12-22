import { View, Text, FlatList, RefreshControl, ScrollView } from 'react-native'
import { Fragment, useMemo, useState } from 'react'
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
import { FillListingModal } from './FillListingModal'
import { Pill } from './Pill'
import { SectionHeading } from '@/components/primitives/SectionHeading'

const expiresIn = (listing: ActiveListing) =>
    GameDataUtil.formatDuration(new Date(listing.expiresAt).getTime() - Date.now(), true)

function OrderTypeBadge({ listing, asTarget = false }: { listing: ActiveListing; asTarget?: boolean }) {
    const isBuy = (listing.orderType === "buy") !== asTarget
    return <Pill label={isBuy ? "Buy" : "Sell"} />
}

function TargetBadge({ listing }: { listing: ActiveListing }) {
    if (!listing.targetUserId) return null
    return <Pill label={listing.targetUserName ? `For ${listing.targetUserName}` : "Private"} />
}

function OrderRow({ listing, offer = false, onPress }: { listing: ActiveListing; offer?: boolean; onPress: () => void }) {
    return (
        <Card
            className="p-3 flex-row gap-3 items-center active:bg-surfaceRaised"
            variant='none'
            onPress={onPress}
        >
            <ItemIcon item={itemRefOf(listing)} rarity={listing.rarity} size={36}/>
            <View className='gap-1 flex-1'>
                <View className='flex-row gap-2 items-center'>
                    <Text className="text-textPrimary font-medium shrink" numberOfLines={1}>{itemNameOf(listing)}</Text>
                    <OrderTypeBadge listing={listing} asTarget={offer} />
                    {offer ? <Pill label={`From ${listing.userName}`} /> : <TargetBadge listing={listing} />}
                </View>
                <View className='flex-row flex-wrap items-center'>
                    <Gold className='text-[10px] text-textMuted' prefix="Each " amount={listing.unitPrice} />
                    <Text className="text-[10px] text-textMuted">
                        {` · ×${GameDataUtil.formatCompactNumber(listing.quantity)} · Expires in ${expiresIn(listing)}`}
                    </Text>
                </View>
            </View>
        </Card>
    )
}

function OffersSection({ offers, onSelect }: { offers: ActiveListing[]; onSelect: (listing: ActiveListing) => void }) {
    return (
        <>
            <SectionHeading>Offers for you</SectionHeading>
            <View className='max-h-60 shrink-0 overflow-hidden bg-surface border border-border rounded-md'>
                <ScrollView showsVerticalScrollIndicator={false} bounces={false} nestedScrollEnabled>
                    {offers.map((offer, index) => (
                        <Fragment key={offer.id}>
                            {index > 0 && <View className="h-px bg-border" />}
                            <OrderRow listing={offer} offer onPress={() => onSelect(offer)} />
                        </Fragment>
                    ))}
                </ScrollView>
            </View>
            <SectionHeading>Your orders</SectionHeading>
        </>
    )
}

type UserListingViewProps = {
    search: string
    onSearchChange: (search: string) => void
}

export default function UserListingView({ search, onSearchChange }: UserListingViewProps) {
    const userListings = useStore(marketStore, s => s.myListings)
    const allOffers = useStore(marketStore, s => s.offers)
    const status = useStore(marketStore, s => s.status)
    const { refreshing, onRefresh } = useRefresh(loadMarket)
    const term = search.trim().toLowerCase()
    const listings = useMemo(
        () => userListings.filter(listing => itemNameOf(listing).toLowerCase().includes(term)),
        [userListings, term],
    )
    const offers = useMemo(
        () => allOffers.filter(listing => itemNameOf(listing).toLowerCase().includes(term)),
        [allOffers, term],
    )

    const [selectedListing, setSelectedListing] = useState<ActiveListing | null>(null)
    const [selectedOffer, setSelectedOffer] = useState<ActiveListing | null>(null)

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
            {offers.length > 0 && <OffersSection offers={offers} onSelect={setSelectedOffer} />}
            <View className='shrink overflow-hidden bg-surface border border-border rounded-md'>
                <FlatList
                    data={listings}
                    showsVerticalScrollIndicator={false}
                    keyExtractor={(listing) => listing.id}
                    ItemSeparatorComponent={() => <View className="h-px bg-border" />}
                    refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
                    renderItem={({ item }) => <OrderRow listing={item} onPress={() => setSelectedListing(item)} />}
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
                                <TargetBadge listing={selectedListing} />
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
                            size='md'
                            variant='secondary'
                            fullWidth
                            loading={status == "loading"}
                            onPress={() => cancelOrder(selectedListing)}
                        />
                    </ModalFooter>
                </Modal>}
            {selectedOffer && <FillListingModal listing={selectedOffer} onClose={() => setSelectedOffer(null)} />}
        </View>
    )
}
