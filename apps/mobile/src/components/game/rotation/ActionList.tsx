import { View, Text } from 'react-native'
import type { Action, CategoryStats } from '@idlerpg/shared'
import { Card } from '@/components/primitives/Card'
import { SectionHeading } from '@/components/primitives/SectionHeading'
import { GameDataUtil } from '@/util/game-data-util'

type ActionListProps = {
    actions: Action[]
    stats: CategoryStats | undefined
    showYield: boolean
    onSelect: (action: Action) => void
}

function actionSummary(action: Action, stats: CategoryStats | undefined, showYield: boolean) {
    const gain = (multiplier: number, stat: number | undefined) => multiplier * (stat ?? 0)
    const parts = [
        `P ${GameDataUtil.formatCompactNumber(gain(action.progressMultiplier, stats?.progress))}`,
        `Q ${GameDataUtil.formatCompactNumber(gain(action.qualityMultiplier, stats?.quality))}`,
    ]
    if (showYield) parts.push(`Y ${GameDataUtil.formatCompactNumber(gain(action.yieldMultiplier, stats?.yield))}`)
    return parts.join(' · ')
}

export function ActionList({ actions, stats, showYield, onSelect }: ActionListProps) {
    return (
        <View className='gap-1.5'>
            <SectionHeading>Actions</SectionHeading>
            <View className='gap-2'>
                {actions.map((item) => (
                    <Card
                        key={item.id}
                        className="py-1.5 px-2 flex-row items-center justify-between rounded-md border bg-surfaceRaised border-border active:bg-border"
                        onPress={() => onSelect(item)}
                        variant="none"
                    >
                        <View className='gap-0.5'>
                            <Text className="text-textSecondary text-xs font-bold">{item.name}</Text>
                            <Text className="text-textMuted text-xs">{actionSummary(item, stats, showYield)}</Text>
                        </View>
                        <Text className="text-primary text-sm font-semibold">{item.gatheringPointCost} GP</Text>
                    </Card>
                ))}
            </View>
        </View>
    )
}
