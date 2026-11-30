import { Screen } from '@/components/primitives/Screen'
import PageHeader from '@/components/primitives/PageHeader'
import GoToCard from '@/components/primitives/GoToCard'
import PlayerCard from '@/components/game/PlayerCard'

export default function Home() {
    return (
        <Screen className='gap-3'>
            <PageHeader name='Home'/>
            <PlayerCard/>
            <GoToCard name='Gathering' route='/home/gathering'/>
            <GoToCard name='Crafting' route='/home/crafting'/>
        </Screen>
    )
}