import { View, Text } from 'react-native'
import { useState } from 'react'
import { Modal } from '../../primitives/Modal'
import type { Action, Recipe, ResourceStack } from '@idlerpg/shared'
import { Button } from '../../primitives/Button'
import ResourceSelectionCard from './ResourceSelectionCard'
import RotationSelectionCard from './RotationSelectionCard'
import { recipeOutputName, type RecipeGroup } from './recipeGroups'

interface Props{
    openModal: boolean
    setOpenModal: (open: boolean) => void
    group: RecipeGroup
}

export default function CraftModal({openModal, setOpenModal, group}: Props) {
    const [recipe, setRecipe] = useState<Recipe | null>(group.recipes.length === 1 ? group.recipes[0] : null)
    const [selectedResources, setSelectedResources] = useState<ResourceStack[]>([])
    const [enoughResources, setEnoughResources] = useState(false)
    const [usedActions, setUsedActions] = useState<Action[]>([])

    const [currentPage, setCurrentPage] = useState<"ResourceSelection" | "RotationSelection">("ResourceSelection")
    const outputName = recipeOutputName(group.recipes[0])

    return (
        <Modal visible={openModal} onClose={() => setOpenModal(false)} className='gap-3'>
            <View>
                <Text className="text-textPrimary text-lg font-medium">{recipe?.recipe.name ?? outputName}</Text>
                <Text className="text-textMuted text-xs">
                    {recipe ? `Makes ${recipe.recipe.outputQuantity} ${outputName} per craft` : "Select an input to see the output"}
                </Text>
            </View>
            {currentPage == "ResourceSelection" && <>
                <ResourceSelectionCard
                    group={group}
                    selectedRecipe={recipe}
                    setSelectedRecipe={setRecipe}
                    selectedResources={selectedResources}
                    setSelectedResources={setSelectedResources}
                    setEnoughResources={setEnoughResources}
                />
                <View className='flex-row w-full justify-end'>
                    <Button
                        title='Next'
                        size='sm'
                        disabled={!recipe || !enoughResources}
                        onPress={() => setCurrentPage("RotationSelection")}
                    />
                </View>
            </>}
            {currentPage == "RotationSelection" && recipe &&
                <RotationSelectionCard
                    selectedRecipe={recipe}
                    selectedResources={selectedResources}
                    usedActions={usedActions}
                    setUsedActions={setUsedActions}
                    onBack={() => setCurrentPage("ResourceSelection")}
                    onStarted={() => setOpenModal(false)}
                />
            }
        </Modal>
    )
}
