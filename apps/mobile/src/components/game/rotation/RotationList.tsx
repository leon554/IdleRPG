import { View, Text, ScrollView } from 'react-native'
import type { Action } from '@idlerpg/shared'

export function RotationList({ actions }: { actions: Action[] }) {
    return (
        <View className='gap-1 h-24'>
            <Text className="text-sm font-medium text-textSecondary">Rotation</Text>
            {actions.length !== 0 ? (
                <ScrollView
                    className="max-h-20"
                    contentContainerClassName="flex-row flex-wrap gap-2"
                    showsVerticalScrollIndicator={false}
                    nestedScrollEnabled
                >
                    {actions.map((action, index) => (
                        <Text
                            key={`${index}-${action.id}`}
                            className="text-center py-0.5 text-textMuted text-xs bg-surfaceRaised px-2 rounded-md"
                        >
                            {index + 1}. {action.name}
                        </Text>
                    ))}
                </ScrollView>
            ) : (
                <Text className="text-textMuted text-xs">Tap an action to add it.</Text>
            )}
        </View>
    )
}
