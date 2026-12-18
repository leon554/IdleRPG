import { View } from 'react-native'
import { useState } from 'react'
import { Modal, ModalFooter } from '../../primitives/Modal'
import type { Action, Recipe, ResourceStack } from '@idlerpg/shared'
import { Button } from '../../primitives/Button'
import ResourceSelectionCard from './ResourceSelectionCard'
import RotationSelectionCard from './RotationSelectionCard'
import { recipeOutputName, type RecipeGroup } from './recipeGroups'
import { InfoButton } from '@/components/primitives/InfoButton'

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
        <Modal
            visible={openModal}
            onClose={() => setOpenModal(false)}
            title={`Craft ${recipe?.recipe.name ?? outputName}`}
            titleAccessory={<InfoButton topic='crafting' />}
            subtitle={recipe ? `Makes ${recipe.recipe.outputQuantity} ${outputName} per craft` : "Choose the materials to use"}
            scrollable={currentPage === "RotationSelection"}
            className='gap-3'
        >
            {currentPage == "ResourceSelection" && <>
                <ResourceSelectionCard
                    group={group}
                    selectedRecipe={recipe}
                    setSelectedRecipe={setRecipe}
                    selectedResources={selectedResources}
                    setSelectedResources={setSelectedResources}
                    setEnoughResources={setEnoughResources}
                />
                <ModalFooter>
                    <Button
                        title='Next'
                        size='md'
                        fullWidth
                        disabled={!recipe || !enoughResources}
                        onPress={() => setCurrentPage("RotationSelection")}
                    />
                </ModalFooter>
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
