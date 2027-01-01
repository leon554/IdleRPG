import { View, Text, ScrollView } from 'react-native'
import { cycleLengthMs, EffectApplier, type Action } from '@idlerpg/shared'
import { SectionHeading } from '@/components/primitives/SectionHeading'
import { GameDataUtil } from '@/util/game-data-util'
import { useCategoryEffects } from '../effects/useCategoryEffects'

type RotationListProps = {
    actions: Action[]
    categoryId: string
}

export function RotationList({ actions, categoryId }: RotationListProps) {
    const effects = useCategoryEffects(categoryId)
    const cycleMs = EffectApplier.applyCycleSpeedBoost(cycleLengthMs(actions), effects)

    return (
        <View className='gap-1.5'>
            <View className='flex-row items-center justify-between'>
                <SectionHeading>Rotation</SectionHeading>
                {actions.length !== 0 && (
                    <Text className="text-xs text-textMuted">
                        Cycle length: <Text className="font-semibold text-textSecondary">{GameDataUtil.formatCycleLength(cycleMs)}</Text>
                    </Text>
                )}
            </View>
            {actions.length !== 0 ? (
                <ScrollView
                    horizontal
                    contentContainerClassName="gap-2"
                    showsHorizontalScrollIndicator={false}
                    nestedScrollEnabled
                >
                    {actions.map((action, index) => (
                        <View
                            key={`${index}-${action.id}`}
                            className="flex-row items-center px-1.5 py-0.5 bg-surfaceRaised rounded-md border border-border"
                        >
                            <Text className="text-xs text-textMuted">
                                {index + 1}. {action.name}
                            </Text>
                        </View>
                    ))}
                </ScrollView>
            ) : (
                <Text className="text-textMuted text-xs">Tap an action to add it.</Text>
            )}
        </View>
    )
}
