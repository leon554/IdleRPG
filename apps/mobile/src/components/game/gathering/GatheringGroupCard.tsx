import { View, Text, FlatList} from 'react-native'
import { Card } from '@/components/primitives/Card'
import { GatheringGroup } from '@idlerpg/shared'
import { Dispatch, SetStateAction } from 'react'
import { useStore } from '@/lib/store'
import { progressStore } from '@/stores/progress'
import { LevelTag } from '@/components/primitives/LevelTag'
import { toast } from '@/components/primitives/Toast'
import { haptics } from '@/lib/haptics'
import { ItemIcon } from '../item/ItemIcon'
import { GameDataUtil } from '@/util/game-data-util'
import { SwipeTabsHorizontalScroll } from '@/components/primitives/SwipeableTabs';

interface Props{
    gatheringGroup: GatheringGroup
    setSelectedGatheringGroup: Dispatch<SetStateAction<GatheringGroup | null>>
}

export default function GatheringGroupCard({gatheringGroup, setSelectedGatheringGroup}: Props) {
    const progress = useStore(progressStore, p => p.progress[gatheringGroup.categoryId])
    const unlocked = gatheringGroup.levelRequirement == 1 ? 
        true : progress ? progress.level >= gatheringGroup.levelRequirement : false
    

    function handlePress(){
        if(!unlocked){
            toast.warning(`Reach level ${gatheringGroup.levelRequirement} to start gathering.`)
            return
        }
        haptics.tap()
        setSelectedGatheringGroup(gatheringGroup)
    }

    return (
        <Card className="gap-2 p-3 active:bg-surfaceRaised"
            variant="none"
            onPress={() => handlePress()}
        >
            <View className='gap-0'>
                <View className='flex-row items-center gap-2'>
                    <View style={{ opacity: unlocked ? 1 : 0.4 }}>
                        <ItemIcon item={{ type: "resource", id: gatheringGroup.mainResource.id }} size={32} />
                    </View>
                    <Text className={`text-lg font-medium shrink ${unlocked ? "text-textPrimary" : "text-textMuted"}`} numberOfLines={1}>
                        {gatheringGroup.name}
                    </Text>
                    <LevelTag level={gatheringGroup.levelRequirement} unlocked={unlocked} />
                </View>
                <View className='flex-row gap-2.5'>
                    <View className='flex-row gap-0.5'>
                        <Text className="text-textMuted text-xs">{gatheringGroup.mainResource.itemName}: </Text>
                        <Text className="text-textMuted text-xs">100%</Text>
                    </View>
                    {gatheringGroup.secondaryResources.length > 0 &&
                        <FlatList
                            horizontal
                            renderScrollComponent={(scrollProps) => <SwipeTabsHorizontalScroll {...scrollProps} />}
                            data={gatheringGroup.secondaryResources}
                            keyExtractor={(gg) => String(gg.resource.itemName)}
                            contentContainerStyle={{ gap: 12 }}
                            renderItem={({ item }) => (
                                <View className='flex-row gap-0.5'>
                                    <Text className="text-textMuted text-xs">{item.resource.itemName}: </Text>
                                    <Text className="text-textMuted text-xs">{GameDataUtil.roundToSignificant(item.dropChance * 100)}%</Text>
                                </View>
                            )}
                        />
                    }
                </View>
            </View>
        </Card>
    )
}