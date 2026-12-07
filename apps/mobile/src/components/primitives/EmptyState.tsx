import { Text, View } from 'react-native'

export function EmptyState({ title, hint }: { title: string; hint?: string }) {
    return (
        <View className='px-4 py-6 items-center gap-1'>
            <Text className='text-textSecondary text-center'>{title}</Text>
            {hint && <Text className='text-textMuted text-xs text-center'>{hint}</Text>}
        </View>
    )
}
