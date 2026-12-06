import { View, Text } from 'react-native'
import { useEffect, useState } from 'react'
import { Modal } from '@/components/primitives/Modal'
import { useStore } from '@/lib/store'
import { inventoryStore, selectInventoryFull } from '@/stores/inventory'
import { staticDataStore } from '@/stores/staticData'
import { statsStore } from '@/stores/stats'
import { startGatherTask, taskStore } from '@/stores/task'
import { errorMessage } from '@/lib/api-service-layer/errors'
import { Action, GatheringGroup} from '@idlerpg/shared'
import { RARITIES } from '@idlerpg/shared/src/gameData'
import { Button } from '@/components/primitives/Button'
import { toast } from '@/components/primitives/Toast'
import { GameDataUtil } from '@/util/game-data-util'
import { RotationStatBars } from '../rotation/RotationStatBars'
import { RarityOdds } from '../rotation/RarityOdds'
import { ActionList } from '../rotation/ActionList'
import { RotationList } from '../rotation/RotationList'

interface Props{
    openModal: boolean
    setOpenModal: (open: boolean) => void
    categoryId: string
    selectedGatheringGroup: GatheringGroup
}

export default function GatherModal({openModal, setOpenModal, categoryId, selectedGatheringGroup}: Props) {
    const actions = useStore(staticDataStore, (s) => s.actions);
    const stats = useStore(statsStore, s => s.stats[categoryId])
    const starting = useStore(taskStore, (s) => s.starting)
    const inventoryFull = useStore(inventoryStore, selectInventoryFull)
    const [progress, setProgress] = useState({
        progress: 0,
        quality: 0,
        yield: 0
    })

    const resource = selectedGatheringGroup.mainResource
    const [usedGP, setUsedGP] = useState(0)
    const [usedActions, setUsedActions] = useState<Action[]>([])
    const rarities = GameDataUtil.applyRarityMultiplier(RARITIES, (Math.min(selectedGatheringGroup.mainResource.qualityRequirement, progress.quality)/selectedGatheringGroup.mainResource.qualityRequirement))

    useEffect(() => {
        if(usedGP >= stats.gatheringPoints && progress.progress < selectedGatheringGroup.mainResource.progressRequirement){
            toast.error("Failed", {duration: 1500})
            reset()
            return
        }

    }, [usedGP])

    function reset(){
        setProgress({
            progress: 0,
            quality: 0,
            yield: 0
        })
        setUsedActions([])
        setUsedGP(0)
    }

    function calculateYieldMultiplie(){
        return `${Math.floor((Math.min(selectedGatheringGroup.mainResource.yieldRequirement, progress.yield)/selectedGatheringGroup.mainResource.yieldRequirement)/0.25)}`
    }

    async function start(){
        try {
            await startGatherTask(selectedGatheringGroup.id, usedActions.map((a) => a.id))
            toast.success(`Started gathering ${selectedGatheringGroup.mainResource.itemName}`, {duration: 1500})
            setOpenModal(false)
        } catch (error) {
            toast.error(errorMessage(error))
        }
    }

    function useAction(item: Action){
        if(usedGP + item.gatheringPointCost > stats.gatheringPoints){
            toast.warning("Not enough gathering points for this action!", {duration: 1500})
            return
        }
        setUsedGP(p => p += item.gatheringPointCost)
        setProgress(p => ({
            progress: p.progress + item.progressMultiplier * stats.progress,
            quality: p.quality + item.qualityMultiplier * stats.quality,
            yield: p.yield + item.yieldMultiplier * stats.yield
        }))
        setUsedActions(p => [...p, item])
    }
    

    return (
        <Modal visible={openModal} onClose={() => setOpenModal(false)} className='gap-0'>
            <Text className="text-textPrimary text-lg font-medium">Gather</Text>
            <RotationStatBars stats={[
                { label: 'Progress', value: progress.progress, max: resource.progressRequirement, met: progress.progress >= resource.progressRequirement },
                { label: 'Quality', value: progress.quality, max: resource.qualityRequirement, met: progress.quality >= resource.qualityRequirement },
                { label: `Yield ${calculateYieldMultiplie()}x`, value: progress.yield, max: resource.yieldRequirement, met: progress.yield >= resource.yieldRequirement },
                { label: 'Gathering Points', value: (stats?.gatheringPoints ?? 0) - usedGP, max: stats?.gatheringPoints ?? 0, unit: 'GP' },
            ]} />
            <RarityOdds rarities={rarities} />
            <ActionList actions={actions} stats={stats} showYield onSelect={useAction} />
            <RotationList actions={usedActions} />
            <View className='flex-row gap-3 mt-5'>
                <Button
                    title='Reset'
                    size='sm'
                    variant="secondary"
                    className='w-[30%]'
                    onPress={() => reset()}
                />
                <Button
                    title='Start'
                    size='sm'
                    className='w-[67%]'
                    loading={starting}
                    disabled={starting || inventoryFull || usedActions.length === 0}
                    onPress={start}
                />
            </View>
            {inventoryFull && (
                <Text className="text-danger text-xs text-center">Inventory full: sell items to start a task</Text>
            )}
        </Modal>
    )
}