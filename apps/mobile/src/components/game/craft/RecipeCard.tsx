import { View, Text, FlatList } from 'react-native'
import { Card } from '@/components/primitives/Card'
import { useStore } from '@/lib/store'
import { progressStore } from '@/stores/progress'
import { LevelTag } from '@/components/primitives/LevelTag'
import { toast } from '@/components/primitives/Toast'
import { haptics } from '@/lib/haptics'
import { ItemIcon } from '../item/ItemIcon'
import { recipeOutput, recipeOutputName, recipeUnlocked, type RecipeGroup } from './recipeGroups'
import { SwipeTabsHorizontalScroll } from '@/components/primitives/SwipeableTabs'

interface Props{
    group: RecipeGroup
    onSelect: (group: RecipeGroup) => void
}

export default function RecipeCard({group, onSelect}: Props) {
    const [first] = group.recipes
    const level = useStore(progressStore, p => p.progress[first.categoryId]?.level)
    const unlocked = group.recipes.some(r => recipeUnlocked(r, level))

    const inputs = group.recipes.length === 1
        ? first.requiredResources.map(i => `${i.name} ×${i.amount}`)
        : [group.recipes.map(r => r.requiredResources.map(i => i.name).join(" + ")).join(" / ")]

    function handlePress(){
        if(!unlocked){
            toast.warning(`Reach level ${first.recipe.levelRequirement} to start crafting.`)
            return
        }
        haptics.tap()
        onSelect(group)
    }

    return (
        <Card className='gap-2 p-3 active:bg-surfaceRaised'
            variant='none'
            onPress={() => handlePress()}
        >
            <View className='gap-0'>
                <View className='flex-row items-center gap-2'>
                    <View style={{ opacity: unlocked ? 1 : 0.4 }}>
                        <ItemIcon item={recipeOutput(first)} size={32} />
                    </View>
                    <Text className={`text-lg font-medium shrink ${unlocked ? "text-textPrimary" : "text-textMuted"}`} numberOfLines={1}>
                        {recipeOutputName(first)}
                    </Text>
                    <LevelTag level={first.recipe.levelRequirement} unlocked={unlocked} />
                </View>
                <View>
                    <FlatList
                        horizontal
                        renderScrollComponent={(scrollProps) => <SwipeTabsHorizontalScroll {...scrollProps} />}
                        data={inputs}
                        keyExtractor={(item) => item}
                        contentContainerStyle={{ gap: 10 }}
                        renderItem={({ item }) => (
                            <Text className="text-xs w-fit text-textMuted rounded-md">
                                {item}
                            </Text>
                        )}
                    />
                </View>
            </View>
        </Card>
    )
}
