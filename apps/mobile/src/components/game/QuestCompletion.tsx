import { View, Text } from 'react-native'
import { QUEST_COUNT } from '@idlerpg/shared'
import { CardSection } from '../primitives/CardSection'
import { ProgressBar } from '../primitives/ProgressBar'

export function QuestCompletion({ completed }: { completed: number | null }) {
    const accessibilityLabel = completed === null
        ? 'Quests completed, loading'
        : `${completed} of ${QUEST_COUNT} quests completed`

    return (
        <CardSection title='Quests'>
            <View className='gap-1' accessible accessibilityLabel={accessibilityLabel}>
                <View className='flex-row items-center justify-between'>
                    <Text className='text-sm text-textMuted'>Completed</Text>
                    <Text className='text-sm text-textMuted'>
                        <Text className='font-semibold text-textSecondary'>{completed ?? '–'}</Text> / {QUEST_COUNT}
                    </Text>
                </View>
                <ProgressBar value={completed ?? 0} max={QUEST_COUNT} size='sm' />
            </View>
        </CardSection>
    )
}
