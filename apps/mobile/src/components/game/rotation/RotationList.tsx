import { View, Text, ScrollView } from 'react-native'
import type { Action } from '@idlerpg/shared'
import { SectionHeading } from '@/components/primitives/SectionHeading'

export function RotationList({ actions }: { actions: Action[] }) {
    return (
        <View className='gap-1.5'>
            <SectionHeading>Rotation</SectionHeading>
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
