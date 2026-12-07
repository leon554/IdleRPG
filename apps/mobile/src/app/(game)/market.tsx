import { useState } from 'react'
import { View } from 'react-native'
import { Screen } from '@/components/primitives/Screen'
import PageHeader from '@/components/primitives/PageHeader'
import { SegmentedControl } from '@/components/primitives/SegmentedControl'
import MarketListingView from '@/components/game/market/MarketListingView'
import UserListingView from '@/components/game/market/UserListingView'
import { CompactToastAnchor } from '@/components/primitives/CompactToast'

export default function market() {
    const [tab, setTab] = useState<"all" | "mine">("all")
    const [search, setSearch] = useState("")

    return (
        <Screen edges={['top', 'left', 'right']} className='gap-2'>
            <PageHeader name='Market' info='market' />
            <View className='flex-1'>
                {tab == "all" && <MarketListingView search={search} onSearchChange={setSearch}/>}
                {tab == "mine" && <UserListingView search={search} onSearchChange={setSearch}/>}
            </View>
            <CompactToastAnchor>
                <SegmentedControl
                    options={[{ value: "all", label: "All orders" }, { value: "mine", label: "My orders" }]}
                    value={tab}
                    onChange={setTab}
                />
            </CompactToastAnchor>
        </Screen>
    )
}
