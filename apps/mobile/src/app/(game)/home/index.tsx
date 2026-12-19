import { Screen } from '@/components/primitives/Screen'
import NavList from '@/components/primitives/NavList'
import PlayerCard from '@/components/game/PlayerCard'
import { GlobalEffectsCard } from '@/components/game/effects/GlobalEffectsCard'
import { CategoryTypeIcon } from '@/components/game/CategoryIcon'
import { useStore } from '@/lib/store'
import { progressStore, totalLevel } from '@/stores/progress'
import { GameDataUtil } from '@/util/game-data-util'
import { ActiveQuests } from '@/components/game/quests/ActiveQuests'
import { router } from 'expo-router'
import { RefreshControl } from 'react-native'
import { refreshAll } from '@/stores/refresh'
import { useRefresh } from '@/hooks/useRefresh'
import { colors } from '@/theme'

export default function Home() {
    const progress = useStore(progressStore, (p) => p.progress)
    const { refreshing, onRefresh } = useRefresh(refreshAll)

    return (
        <Screen
            edges={['top', 'left', 'right']}
            scroll
            className='gap-2'
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
        >
            <PlayerCard/>
            <GlobalEffectsCard/>
            <ActiveQuests/>
            <NavList items={[
                {
                    key: 'gathering',
                    name: 'Gathering',
                    label: `Total Lv ${totalLevel(progress, GameDataUtil.GATHERING_CATEGORY_IDS)}`,
                    icon: <CategoryTypeIcon type='gathering'/>,
                    onPress: () => router.push('/home/gathering'),
                },
                {
                    key: 'crafting',
                    name: 'Crafting',
                    label: `Total Lv ${totalLevel(progress, GameDataUtil.CRAFTING_CATEGORY_IDS)}`,
                    icon: <CategoryTypeIcon type='crafting'/>,
                    onPress: () => router.push('/home/crafting'),
                },
            ]}/>
        </Screen>
    )
}
