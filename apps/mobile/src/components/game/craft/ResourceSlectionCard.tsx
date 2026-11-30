import { View, Text, FlatList} from 'react-native'
import { useEffect, useMemo } from 'react'
import { Card } from '../../primitives/Card'
import { useStore } from '@/lib/store'
import { Recipe, ResourceStack} from '@idlerpg/shared'
import { GameDataUtil } from '@/util/game-data-util'
import { inventoryStore } from '@/stores/inventory'
import { progressStore } from '@/stores/progress'
import { colors } from '@/theme'
import type { Dispatch, SetStateAction } from 'react'
import { recipeUnlocked, recipeUsesResource, type RecipeGroup } from './recipeGroups'

interface Props{
    group: RecipeGroup
    selectedRecipe: Recipe | null
    setSelectedRecipe: (recipe: Recipe) => void
    selectedResources: ResourceStack[]
    setSelectedResources: Dispatch<SetStateAction<ResourceStack[]>>
    setEnoughResources: Dispatch<SetStateAction<boolean>>
}

export default function ResourceSelectionCard({group, selectedRecipe, setSelectedRecipe, selectedResources, setSelectedResources, setEnoughResources}: Props) {
    const invetory = useStore(inventoryStore, i => i.inventory?.resources)
    const level = useStore(progressStore, p => p.progress[group.recipes[0].categoryId]?.level)

    const releventResources = useMemo(
        () => (invetory ?? []).filter(i => group.recipes.some(r => recipeUsesResource(r, i.resource.id)))
        .sort((a, b) => b.resource.tier - a.resource.tier),
        [invetory, group],
    )

    useEffect(() => {
        setEnoughResources(!!selectedRecipe && selectedRecipe.requiredResources.every(r => findMatchingSelectedResourceAmt(r.resourceId) >= r.amount))
    }, [selectedRecipe, selectedResources])

    function recipeFor(stack: ResourceStack): Recipe | null {
        if (selectedRecipe && recipeUsesResource(selectedRecipe, stack.resource.id)) return selectedRecipe
        return group.recipes.find(r => recipeUsesResource(r, stack.resource.id) && recipeUnlocked(r, level)) ?? null
    }

    function addResource(resource: ResourceStack){
        const recipe = recipeFor(resource)
        if (!recipe) return
        if (recipe !== selectedRecipe) setSelectedRecipe(recipe)
        setSelectedResources(prev => [
            ...prev.filter(p => p.resource.id != resource.resource.id && recipeUsesResource(recipe, p.resource.id)),
            resource,
        ])
    }

    function findMatchingSelectedResourceAmt(resourceId: string){
        const matchingResource = selectedResources.find(r => r.resource.id == resourceId)
        if(!matchingResource) return 0
        return matchingResource.quantity
    }

    return (
        <View className='gap-2'>
            {selectedRecipe && <FlatList
                horizontal
                data={selectedRecipe.requiredResources}
                keyExtractor={(item) => String(item.resourceId)}
                contentContainerStyle={{ gap: 10 }}
                renderItem={({ item }) => {
                    const selectedAmt =  findMatchingSelectedResourceAmt(item.resourceId)

                    return(
                        <View className=''>
                            <Text className="text-xs w-fit text-textMuted rounded-md"
                                style={{color: selectedAmt >= item.amount ? colors.success : ""}}
                            >
                                {item.name} {selectedAmt}/{item.amount}
                            </Text>
                        </View>
                    )
                }}
            />}
            <FlatList
                data={releventResources}
                keyExtractor={(item) => `${item.resource.id}:${item.rarity.id}`}
                contentContainerStyle={{ gap: 10 }}
                renderItem={({ item }) => {
                    const locked = !recipeFor(item)
                    const unlockLevel = group.recipes.find(r => recipeUsesResource(r, item.resource.id))?.recipe.levelRequirement

                    return (
                        <Card className={`flex-row items-center gap-1.5 p-2`}
                            onPress={locked ? undefined : () => addResource(item)}
                            style={{
                                opacity: locked ? 0.4 : 1,
                                borderColor: selectedResources.some(r => r.rarity.id == item.rarity.id && r.resource.id == item.resource.id) ?
                                    colors.primary : ""
                            }}
                        >
                            <View className="w-3 h-3 rounded-md" style={{ backgroundColor: item.rarity.color }} />
                            <Text className="text-xs w-fit text-textMuted rounded-md">
                                {item.resource.itemName}
                            </Text>
                            <Text className="text-xs w-fit text-textMuted rounded-md">
                                {GameDataUtil.formatCompactNumber(item.quantity)}
                            </Text>
                            {locked && (
                                <Text className="text-xs text-textMuted ml-auto">Lv {unlockLevel}</Text>
                            )}
                        </Card>
                    )
                }}
            />
        </View>
    )
}
