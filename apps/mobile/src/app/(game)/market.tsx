import { Screen } from '@/components/primitives/Screen'
import PageHeader from '@/components/primitives/PageHeader'
import { useState } from 'react'
import { SegmentedControl } from '@/components/primitives/SegmentedControl'
import MarketListingView from '@/components/game/market/MarketListingView'

export default function market() {
    const [tab, setTab] = useState<"listings" | "mylistings">("listings")

    return (
        <Screen className='gap-3'>
            <PageHeader name='Market'/>
            <SegmentedControl
                options={[{ value: "listings", label: "Listings" }, { value: "mylistings", label: "My Listings" }]}
                value={tab}
                onChange={setTab}
            />
            {tab == "listings" && <MarketListingView/>}
        </Screen>
    )
}