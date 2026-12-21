import { Pressable, Text, View } from 'react-native'
import Entypo from '@expo/vector-icons/Entypo'
import { colors } from '@/theme'
import { haptics } from '@/lib/haptics'

type LinkRowProps = {
    label: string
    hint?: string
    onPress: () => void
}

export function LinkRow({ label, hint, onPress }: LinkRowProps) {
    return (
        <Pressable
            onPress={() => {
                haptics.tap()
                onPress()
            }}
            accessibilityRole='link'
            accessibilityLabel={label}
            accessibilityHint={hint}
            className='flex-row items-center justify-between gap-3 active:opacity-60'
        >
            <View className='flex-1'>
                <Text className='text-textPrimary font-medium'>{label}</Text>
                {hint ? <Text className='text-textMuted text-xs mt-0.5'>{hint}</Text> : null}
            </View>
            <Entypo name='export' size={14} color={colors.textMuted} />
        </Pressable>
    )
}
