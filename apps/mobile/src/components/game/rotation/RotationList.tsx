import { View, Text, ScrollView } from 'react-native'
import type { Action } from '@idlerpg/shared'

export function RotationList({ actions }: { actions: Action[] }) {
    return (
        <View className='gap-1'>
            <Text className={"text-sm font-medium text-textSecondary mt-5"}>Rotation</Text>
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
                            className="grow text-center py-0.5 text-textMuted text-xs bg-surfaceRaised px-2 rounded-md"
                        >
                            {index + 1}. {action.name}
                        </Text>
                    ))}
                </ScrollView>
            ) : (
                <Text className="text-textMuted text-xs">Select an action...</Text>
            )}
        </View>
    )
}
