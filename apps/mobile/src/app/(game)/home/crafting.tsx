import { ScrollView } from 'react-native'
import { router } from 'expo-router'
import { CATEGORIES } from '@idlerpg/shared'
import { Screen } from '@/components/primitives/Screen'
import PageHeader from '@/components/primitives/PageHeader'
import NavList from '@/components/primitives/NavList'
import { CategoryIcon } from '@/components/game/CategoryIcon'
import { useStore } from '@/lib/store'
import { staticDataStore } from '@/stores/staticData'
import { levelOf, progressStore } from '@/stores/progress'
import { GameDataUtil } from '@/util/game-data-util'

export default function Crafting() {
    const recipes = useStore(staticDataStore, (s) => s.recipes)
    const progress = useStore(progressStore, (p) => p.progress)

    const items = GameDataUtil.CRAFTING_CATEGORY_IDS
        .filter((id) => recipes[id]?.length)
        .map((id) => ({
            key: id,
            name: CATEGORIES[id].name,
            label: `Lv ${levelOf(progress, id)}`,
            icon: <CategoryIcon id={id}/>,
            onPress: () => router.push(`/home/category-recipes/${id}`),
        }))

    return (
        <Screen edges={['top', 'left', 'right']} className="gap-2">
            <PageHeader name="Crafting" backTo="/home"/>
            <ScrollView showsVerticalScrollIndicator={false}>
                <NavList items={items}/>
            </ScrollView>
        </Screen>
    )
}
