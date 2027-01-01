import { View, Text } from 'react-native'
import { InfoButton } from '@/components/primitives/InfoButton'
import { useEffect, useState } from 'react'
import { Modal, ModalFooter } from '@/components/primitives/Modal'
import { useStore } from '@/lib/store'
import { inventoryStore, selectInventoryFull } from '@/stores/inventory'
import { staticDataStore } from '@/stores/staticData'
import { statsStore } from '@/stores/stats'
import { startGatherTask, taskStore } from '@/stores/task'
import { errorMessage } from '@/lib/api-service-layer/errors'
import { Action, GatheringGroup, RARITY_LIST, gatheringRarityOdds } from '@idlerpg/shared'
import { Button } from '@/components/primitives/Button'
import { toast } from '@/components/primitives/Toast'
import { showClaimToast } from '../claimToast'
import { RotationStatBars } from '../rotation/RotationStatBars'
import { RarityOdds } from '../rotation/RarityOdds'
import { ActionList } from '../rotation/ActionList'
import { RotationList } from '../rotation/RotationList'
import { SectionHeading } from '@/components/primitives/SectionHeading'
import { readPreference, writePreference } from '@/lib/preferences'
import { maybeAskForPush } from '@/stores/pushPrompt'
import { HELP } from '@/content/help'
import { Block } from '@/components/primitives/InfoButton'

interface Props{
    openModal: boolean
    setOpenModal: (open: boolean) => void
    categoryId: string
    selectedGatheringGroup: GatheringGroup
}
const KEY = "TutorialSeen"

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
    const [tutorialSeen, setTutorialSeen] = useState(true)

    const resource = selectedGatheringGroup.mainResource
    const [usedGP, setUsedGP] = useState(0)
    const [usedActions, setUsedActions] = useState<Action[]>([])
    const progressMet = progress.progress >= resource.progressRequirement
    const rarityOdds = gatheringRarityOdds(RARITY_LIST, { quality: progress.quality, requirement: selectedGatheringGroup.mainResource.qualityRequirement })

    useEffect(() => {
        const getSeen = async () => await readPreference(KEY).then((v) =>
            setTutorialSeen(v == "seen")
        ).catch(() => setTutorialSeen(false))

        getSeen()
        if(usedGP >= stats.gatheringPoints && progress.progress < selectedGatheringGroup.mainResource.progressRequirement){
            toast.warning("Out of GP before reaching Progress. Rotation reset.")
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

    function calculateYieldMultiplier(){
        return `${Math.floor((Math.min(selectedGatheringGroup.mainResource.yieldRequirement, progress.yield)/selectedGatheringGroup.mainResource.yieldRequirement)/0.25)}`
    }

    async function start(){
        try {
            const { claim } = await startGatherTask(selectedGatheringGroup.id, usedActions.map((a) => a.id))
            toast.success(`Started gathering ${selectedGatheringGroup.mainResource.itemName}`)
            await writePreference(KEY, "seen")
            setOpenModal(false)
            if (claim?.items.length) showClaimToast(claim)
            maybeAskForPush({ item: { type: 'resource', id: resource.id }, name: resource.itemName }).catch(() => {})
        } catch (error) {
            toast.error(errorMessage(error))
        }
    }

    function useAction(item: Action){
        if(usedGP + item.gatheringPointCost > stats.gatheringPoints){
            toast.warning("Not enough GP for that action.")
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
        <Modal
            visible={openModal}
            onClose={() => setOpenModal(false)}
            title={`Gather ${resource.itemName}`}
            titleAccessory={<InfoButton topic='gathering' />}
            subtitle='Build a rotation that reaches max progress'
            className='gap-3'
        >   
            <View className='gap-1.5'>
                <SectionHeading>Progress</SectionHeading>
                <RotationStatBars stats={[
                    { label: 'Progress', value: progress.progress, max: resource.progressRequirement, met: progressMet },
                    { label: 'Quality', value: progress.quality, max: resource.qualityRequirement, met: progress.quality >= resource.qualityRequirement },
                    { label: `Yield ×${calculateYieldMultiplier()}`, value: progress.yield, max: resource.yieldRequirement, met: progress.yield >= resource.yieldRequirement },
                    { label: 'GP left', value: (stats?.gatheringPoints ?? 0) - usedGP, max: stats?.gatheringPoints ?? 0 },
                ]} />
                {!tutorialSeen && 
                    <Text className='text-xs text-textMuted'>
                        To successfully start a gathering rotation you must have the progress bar at 100%. Click on the info icon next to the heading for more information
                    </Text>
                }
            </View>
            <RarityOdds odds={rarityOdds} />
            <ActionList actions={actions} stats={stats} showYield onSelect={useAction} />
            <RotationList actions={usedActions} categoryId={categoryId} />
            <ModalFooter>
                <View className='flex-row gap-3 mt-2'>
                    <Button
                        title='Reset'
                        size='md'
                        variant="secondary"
                        className='flex-1'
                        onPress={() => reset()}
                    />
                    <Button
                        title='Start'
                        size='md'
                        className='flex-[2]'
                        loading={starting}
                        disabled={starting || inventoryFull || !progressMet}
                        onPress={start}
                    />
                </View>
                {inventoryFull && (
                    <Text className="text-danger text-xs text-center">Inventory full: sell items to start a task</Text>
                )}
            </ModalFooter>
        </Modal>
    )
}