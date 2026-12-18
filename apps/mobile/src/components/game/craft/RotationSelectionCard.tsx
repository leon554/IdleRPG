import { View, Text } from 'react-native'
import { useMemo, useState } from 'react'
import type { Dispatch, SetStateAction } from 'react'
import { Button } from '../../primitives/Button'
import { AmountInput } from '../../primitives/AmountInput'
import { toast } from '../../primitives/Toast'
import { useStore } from '@/lib/store'
import { inventoryStore, selectInventoryFull } from '@/stores/inventory'
import { staticDataStore } from '@/stores/staticData'
import { statsStore } from '@/stores/stats'
import { startCraftTask, taskStore } from '@/stores/task'
import { errorMessage } from '@/lib/api-service-layer/errors'
import { RARITY_LIST, craftingRarityOdds, type Action, type Recipe, type ResourceStack } from '@idlerpg/shared'
import { RotationStatBars } from '../rotation/RotationStatBars'
import { RarityOdds } from '../rotation/RarityOdds'
import { ActionList } from '../rotation/ActionList'
import { RotationList } from '../rotation/RotationList'
import { SectionHeading } from '@/components/primitives/SectionHeading'
import { ModalFooter } from '@/components/primitives/Modal'

interface Props {
    selectedRecipe: Recipe
    selectedResources: ResourceStack[]
    usedActions: Action[]
    setUsedActions: Dispatch<SetStateAction<Action[]>>
    onBack: () => void
    onStarted: () => void
}

export default function RotationSelectionCard({ selectedRecipe, selectedResources, usedActions, setUsedActions, onBack, onStarted }: Props) {
    const { recipe, requiredResources } = selectedRecipe
    const actions = useStore(staticDataStore, (s) => s.actions)
    const stats = useStore(statsStore, (s) => s.stats[selectedRecipe.categoryId])
    const starting = useStore(taskStore, (s) => s.starting)
    const inventoryFull = useStore(inventoryStore, selectInventoryFull)

    const totals = useMemo(() => usedActions.reduce(
        (t, a) => ({
            progress: t.progress + a.progressMultiplier * (stats?.progress ?? 0),
            quality: t.quality + a.qualityMultiplier * (stats?.quality ?? 0),
            gpUsed: t.gpUsed + a.gatheringPointCost,
        }),
        { progress: 0, quality: 0, gpUsed: 0 },
    ), [usedActions, stats])

    const maxGP = stats?.gatheringPoints ?? 0
    const progressMet = totals.progress >= recipe.progressRequirement

    const rarityOdds = useMemo(() => craftingRarityOdds(RARITY_LIST, {
        quality: totals.quality,
        requirement: recipe.qualityRequirement,
        inputs: requiredResources.map((r) => ({
            rarityId: selectedResources.find((s) => s.resource.id === r.resourceId)?.rarity.id ?? "common",
            amount: r.amount,
        })),
        allowedRarityIds: selectedRecipe.stats.length > 0 ? selectedRecipe.stats.map((s) => s.rarityId) : undefined,
    }), [requiredResources, selectedResources, selectedRecipe.stats, totals.quality, recipe.qualityRequirement])

    const maxCrafts = useMemo(() => Math.max(0, Math.min(...requiredResources.map((r) => {
        const stack = selectedResources.find((s) => s.resource.id === r.resourceId)
        return stack ? Math.floor(stack.quantity / r.amount) : 0
    }))), [requiredResources, selectedResources])

    const [craftCountText, setCraftCountText] = useState('1')
    const [craftCount, setCraftCount] = useState<number | null>(1)

    function useAction(action: Action) {
        if (totals.gpUsed + action.gatheringPointCost > maxGP) {
            toast.warning("Not enough GP for that action.")
            return
        }
        const gpLeft = maxGP - totals.gpUsed - action.gatheringPointCost
        const progressAfter = totals.progress + action.progressMultiplier * (stats?.progress ?? 0)
        const cheapest = Math.min(...actions.map((a) => a.gatheringPointCost))

        if (gpLeft < cheapest && progressAfter < recipe.progressRequirement) {
            toast.warning("Out of GP before reaching Progress. Rotation reset.")
            setUsedActions([])
            return
        }
        setUsedActions((prev) => [...prev, action])
    }

    async function start() {
        if (!craftCount) return
        try {
            await startCraftTask(
                recipe.id,
                craftCount,
                usedActions.map((a) => a.id),
                selectedResources.map((s) => ({ resourceId: s.resource.id, rarityId: s.rarity.id })),
            )
            toast.success(`Started crafting ${recipe.name}`)
            onStarted()
        } catch (error) {
            toast.error(errorMessage(error))
        }
    }

    return (
        <View className='gap-3.5'>
            <RotationStatBars stats={[
                { label: 'Progress', value: totals.progress, max: recipe.progressRequirement, met: progressMet },
                { label: 'Quality', value: totals.quality, max: recipe.qualityRequirement, met: totals.quality >= recipe.qualityRequirement },
                { label: 'GP left', value: maxGP - totals.gpUsed, max: maxGP },
            ]} />
            <RarityOdds odds={rarityOdds} />
            <ActionList actions={actions} stats={stats} showYield={false} onSelect={useAction} />
            <RotationList actions={usedActions} />
            <View className='gap-1.5'>
                <SectionHeading>Craft count (max {maxCrafts})</SectionHeading>
                <AmountInput
                    max={maxCrafts}
                    value={craftCountText}
                    onChangeText={setCraftCountText}
                    onChangeNumber={setCraftCount}
                />
            </View>
            <ModalFooter>
                <View className='flex-row gap-3'>
                    <Button title='Back' size='md' variant="secondary" className='flex-1' onPress={onBack} />
                    <Button title='Reset' size='md' variant="secondary" className='flex-1' onPress={() => setUsedActions([])} />
                    <Button
                        title='Start'
                        size='md'
                        className='flex-[2]'
                        loading={starting}
                        disabled={starting || inventoryFull || !progressMet || !craftCount || craftCount > maxCrafts}
                        onPress={start}
                    />
                </View>
                {inventoryFull && (
                    <Text className="text-danger text-xs text-center">Inventory full: sell items to start a task</Text>
                )}
            </ModalFooter>
        </View>
    )
}
