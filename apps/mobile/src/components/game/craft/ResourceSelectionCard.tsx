import { View, Text } from 'react-native'
import { ModalFlatList } from '@/components/primitives/ModalScroll'
import { useEffect, useMemo } from 'react'
import { Card } from '../../primitives/Card'
import { useStore } from '@/lib/store'
import { Recipe, ResourceStack} from '@idlerpg/shared'
import { GameDataUtil } from '@/util/game-data-util'
import { inventoryStore } from '@/stores/inventory'
import { progressStore } from '@/stores/progress'
import { colors } from '@/theme'
import type { Dispatch, SetStateAction } from 'react'
import { SectionHeading } from '@/components/primitives/SectionHeading'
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

    const resourceGroups = useMemo(() => {
        const byResource = new Map<string, ResourceStack[]>()
        for (const stack of releventResources) {
            const list = byResource.get(stack.resource.id) ?? []
            list.push(stack)
            byResource.set(stack.resource.id, list)
        }
        return [...byResource.values()]
            .map(stacks => [...stacks].sort((a, b) => b.rarity.tier - a.rarity.tier))
            .sort((a, b) =>
                Number(!recipeFor(a[0])) - Number(!recipeFor(b[0])) ||
                b[0].resource.tier - a[0].resource.tier
            )
    }, [releventResources, selectedRecipe, level, group])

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

    function isSelected(stack: ResourceStack) {
        return selectedResources.some(r => r.rarity.id == stack.rarity.id && r.resource.id == stack.resource.id)
    }

    return (
        <View className='gap-3 mt-1'>
            <View className='gap-1.5'>
                <SectionHeading>Required</SectionHeading>
                {selectedRecipe ? (
                    <View className='flex-row flex-wrap gap-2'>
                        {selectedRecipe.requiredResources.map((item) => {
                            const selectedAmt = findMatchingSelectedResourceAmt(item.resourceId)
                            const met = selectedAmt >= item.amount
                            return (
                                <View
                                    key={item.resourceId}
                                    className='flex-row items-center px-1.5 py-0.5 bg-surfaceRaised rounded-md border border-border'
                                    style={met ? { borderColor: colors.success } : undefined}
                                >
                                    <Text className="text-xs" style={{ color: met ? colors.success : colors.textMuted }}>
                                        {item.name} {GameDataUtil.formatCompactNumber(selectedAmt)}/{item.amount}
                                    </Text>
                                </View>
                            )
                        })}
                    </View>
                ) : (
                    <Text className="text-xs text-textMuted">Pick a material to choose a recipe.</Text>
                )}
            </View>

            <View className='shrink'>
                <ModalFlatList
                    data={resourceGroups}
                    keyExtractor={(group) => group[0].resource.id}
                    showsVerticalScrollIndicator={false}
                    contentContainerClassName='gap-3'
                    renderItem={({ item: stacks }) => {
                        const locked = !recipeFor(stacks[0])
                        const unlockLevel = group.recipes.find(r => recipeUsesResource(r, stacks[0].resource.id))?.recipe.levelRequirement

                        return (
                            <View className='gap-1.5' style={{ opacity: locked ? 0.4 : 1 }}>
                                <View className='flex-row items-center justify-between'>
                                    <SectionHeading>{stacks[0].resource.itemName}</SectionHeading>
                                    {locked && <Text className="text-[10px] font-semibold text-textMuted">Lv {unlockLevel}</Text>}
                                </View>
                                {pairs(stacks).map((row) => (
                                    <View key={row[0].rarity.id} className='flex-row gap-2'>
                                        {row.map((item) => (
                                            <View key={item.rarity.id} className='flex-1'>
                                                <Card
                                                    variant='raised'
                                                    className='w-full flex-row items-center gap-1.5 px-2 py-1.5'
                                                    onPress={locked ? undefined : () => addResource(item)}
                                                    style={isSelected(item) ? { borderColor: colors.primary } : undefined}
                                                >
                                                    <View className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: item.rarity.color }} />
                                                    <Text className="flex-1 text-xs text-textSecondary" numberOfLines={1}>
                                                        {item.rarity.name}
                                                    </Text>
                                                    <Text className="text-xs font-medium text-textPrimary">
                                                        {GameDataUtil.formatCompactNumber(item.quantity)}
                                                    </Text>
                                                </Card>
                                            </View>
                                        ))}
                                        {row.length === 1 && <View className='flex-1' />}
                                    </View>
                                ))}
                            </View>
                        )
                    }}
                />
            </View>
        </View>
    )
}

function pairs<T>(items: T[]): T[][] {
    const rows: T[][] = []
    for (let i = 0; i < items.length; i += 2) rows.push(items.slice(i, i + 2))
    return rows
}
