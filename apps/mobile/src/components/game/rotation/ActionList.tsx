import { View, Text, FlatList } from 'react-native'
import type { Action, CategoryStats } from '@idlerpg/shared'
import { Card } from '@/components/primitives/Card'
import { GameDataUtil } from '@/util/game-data-util'

type ActionListProps = {
    actions: Action[]
    stats: CategoryStats | undefined
    showYield: boolean
    onSelect: (action: Action) => void
}

function actionSummary(action: Action, stats: CategoryStats | undefined, showYield: boolean) {
    const gain = (multiplier: number, stat: number | undefined) => multiplier * (stat ?? 0)
    const quality = `Q ${GameDataUtil.formatCompactNumber(gain(action.qualityMultiplier, stats?.quality))}`
    const progress = `P: ${GameDataUtil.formatCompactNumber(gain(action.progressMultiplier, stats?.progress))}`
    return showYield
        ? `Y ${GameDataUtil.formatCompactNumber(gain(action.yieldMultiplier, stats?.yield))}, ${quality}, ${progress}`
        : `${quality}, ${progress}`
}

export function ActionList({ actions, stats, showYield, onSelect }: ActionListProps) {
    return (
        <View className='gap-1'>
            <Text className={"text-sm font-medium text-textSecondary mt-5"}>Actions</Text>
            <FlatList
                data={actions}
                keyExtractor={(action) => action.id}
                ItemSeparatorComponent={() => <View className="h-2" />}
                renderItem={({ item }) => (
                    <Card
                        className="p-1 gap-0.5 flex-row items-center justify-between px-2 rounded-md border bg-surfaceRaised border-border"
                        onPress={() => onSelect(item)}
                        variant="none"
                    >
                        <View className='gap-0.5'>
                            <Text className="text-textSecondary text-xs font-bold">{item.name}</Text>
                            <Text className="text-textMuted text-xs">{actionSummary(item, stats, showYield)}</Text>
                        </View>
                        <Text className="text-primary">GP: {item.gatheringPointCost}</Text>
                    </Card>
                )}
            />
        </View>
    )
}
