import { useState } from 'react'
import { View } from 'react-native'
import { Screen } from '@/components/primitives/Screen'
import PageHeader from '@/components/primitives/PageHeader'
import { SegmentedControl, type SegmentedControlOption } from '@/components/primitives/SegmentedControl'
import MarketListingView from '@/components/game/market/MarketListingView'
import UserListingView from '@/components/game/market/UserListingView'
import MarketStatsLine from '@/components/game/market/MarketStatsLine'
import { CompactToastAnchor } from '@/components/primitives/CompactToast'
import { useStore } from '@/lib/store'
import { marketStore } from '@/stores/market'

type MarketTab = "all" | "mine"

export default function market() {
    const [tab, setTab] = useState<MarketTab>("all")
    const [search, setSearch] = useState("")
    const myOrderCount = useStore(marketStore, (s) => s.myListings.length)

    const tabOptions: SegmentedControlOption<MarketTab>[] = [
        { value: "all", label: "All orders", icon: "storefront-outline" },
        { value: "mine", label: "My orders", icon: "account-outline", count: myOrderCount },
    ]

    return (
        <Screen edges={['top', 'left', 'right']} className='gap-2'>
            <PageHeader name='Market' info='market' />
            <SegmentedControl options={tabOptions} value={tab} onChange={setTab} />
            <View className='flex-1'>
                {tab == "all" && <MarketListingView search={search} onSearchChange={setSearch}/>}
                {tab == "mine" && <UserListingView search={search} onSearchChange={setSearch}/>}
            </View>
            {tab == "all" && (
                <CompactToastAnchor>
                    <MarketStatsLine />
                </CompactToastAnchor>
            )}
        </Screen>
    )
}
