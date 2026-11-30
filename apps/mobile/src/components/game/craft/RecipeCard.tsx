import { View, Text, FlatList } from 'react-native'
import { Card } from '@/components/primitives/Card'
import { useStore } from '@/lib/store'
import { progressStore } from '@/stores/progress'
import { colors } from '@/theme'
import { toast } from '@/components/primitives/Toast'
import { ItemIcon } from '../item/ItemIcon'
import { recipeOutput, recipeOutputName, recipeUnlocked, type RecipeGroup } from './recipeGroups'

interface Props{
    group: RecipeGroup
    onSelect: (group: RecipeGroup) => void
}

export default function RecipeCard({group, onSelect}: Props) {
    const [first] = group.recipes     // the lowest level requirement in the group
    const level = useStore(progressStore, p => p.progress[first.categoryId]?.level)
    const unlocked = group.recipes.some(r => recipeUnlocked(r, level))

    const inputs = group.recipes.length === 1
        ? first.requiredResources.map(i => `${i.name} x${i.amount}`)
        : [group.recipes.map(r => r.requiredResources.map(i => i.name).join(" + ")).join(" / ")]

    function handlePress(){
        if(!unlocked){
            toast.warning(`Reach level ${first.recipe.levelRequirement} to start crafting`, {duration: 800})
            return
        }
        onSelect(group)
    }

    return (
        <Card className='gap-2 p-3'
            onPress={() => handlePress()}
        >
            <View className='gap-0'>
                <View className='flex-row items-center gap-2'>
                    <View style={{ opacity: unlocked ? 1 : 0.4 }}>
                        <ItemIcon item={recipeOutput(first)} size={32} />
                    </View>
                    <Text className="text-textPrimary text-lg font-medium"
                        style={{
                            color: unlocked ? colors.textPrimary : colors.textSecondary
                        }}
                    >
                        {recipeOutputName(first)}
                    </Text>
                    <Text className="text-textMuted text-xs font-medium">
                        Lv {first.recipe.levelRequirement}
                    </Text>
                </View>
                <View>
                    <FlatList
                        horizontal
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
