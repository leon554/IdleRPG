import { Screen } from '@/components/primitives/Screen'
import PageHeader from '@/components/primitives/PageHeader'
import GoToCard from '@/components/primitives/GoToCard'
import PlayerCard from '@/components/game/PlayerCard'
import { useStore } from '@/lib/store'
import { progressStore, totalLevel } from '@/stores/progress'
import { GameDataUtil } from '@/util/game-data-util'

export default function Home() {
    const progress = useStore(progressStore, (p) => p.progress)

    return (
        <Screen className='gap-3'>
            <PlayerCard/>
            <GoToCard name='Gathering' route='/home/gathering' label={`Lv ${totalLevel(progress, GameDataUtil.GATHERING_CATEGORY_IDS)}`}/>
            <GoToCard name='Crafting' route='/home/crafting' label={`Lv ${totalLevel(progress, GameDataUtil.CRAFTING_CATEGORY_IDS)}`}/>
        </Screen>
    )
}