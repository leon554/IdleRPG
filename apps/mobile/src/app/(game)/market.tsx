import { useState } from 'react'
import { View } from 'react-native'
import { Screen } from '@/components/primitives/Screen'
import PageHeader from '@/components/primitives/PageHeader'
import { SegmentedControl, type SegmentedControlOption } from '@/components/primitives/SegmentedControl'
import { SwipeableTabs, useTabPosition } from '@/components/primitives/SwipeableTabs'
import MarketListingView from '@/components/game/market/MarketListingView'
import UserListingView from '@/components/game/market/UserListingView'
import LotteryView from '@/components/game/market/lottery/LotteryView'
import MarketStatsLine from '@/components/game/market/MarketStatsLine'
import { CompactToastAnchor } from '@/components/primitives/CompactToast'
import { useStore } from '@/lib/store'
import { marketStore } from '@/stores/market'
import { lotteryStore } from '@/stores/lottery'
import type { HelpTopic } from '@/content/help'

type MarketTab = "all" | "mine" | "lottery"

const TAB_HELP: Record<MarketTab, HelpTopic> = { all: "market", mine: "market", lottery: "lottery" }
const MARKET_TABS: readonly MarketTab[] = ["all", "mine", "lottery"]

export default function Market() {
    const [tab, setTab] = useState<MarketTab>("all")
    const [search, setSearch] = useState("")
    const myOrderCount = useStore(marketStore, (s) => s.myListings.length + s.offers.length)
    const myTicketCount = useStore(lotteryStore, (s) => s.lottery?.current?.yourTickets ?? 0)
    const position = useTabPosition(MARKET_TABS, tab)

    const tabOptions: SegmentedControlOption<MarketTab>[] = [
        { value: "all", label: "All orders", icon: "storefront-outline" },
        { value: "mine", label: "My orders", icon: "account-outline", count: myOrderCount },
        { value: "lottery", label: "Lottery", icon: "ticket-outline", count: myTicketCount },
    ]

    return (
        <Screen edges={['top', 'left', 'right']} className='gap-2'>
            <PageHeader name='Market' info={TAB_HELP[tab]} />
            <SegmentedControl options={tabOptions} value={tab} onChange={setTab} position={position} />
            <SwipeableTabs
                values={MARKET_TABS}
                value={tab}
                onChange={setTab}
                position={position}
                className='flex-1'
                renderPage={(page) => (
                    <View className='flex-1'>
                        {page == "all" && <MarketListingView search={search} onSearchChange={setSearch}/>}
                        {page == "mine" && <UserListingView search={search} onSearchChange={setSearch}/>}
                        {page == "lottery" && <LotteryView />}
                    </View>
                )}
            />
            {tab == "all" && (
                <CompactToastAnchor>
                    <MarketStatsLine />
                </CompactToastAnchor>
            )}
        </Screen>
    )
}
