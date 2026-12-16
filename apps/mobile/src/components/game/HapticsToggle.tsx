import { Switch, Text, View } from 'react-native'
import { colors } from '@/theme'
import { useStore } from '@/lib/store'
import { haptics } from '@/lib/haptics'
import { hapticsStore, setHapticsEnabled } from '@/stores/haptics'

export default function HapticsToggle() {
    const enabled = useStore(hapticsStore, (s) => s.enabled)

    const toggle = async (next: boolean) => {
        await setHapticsEnabled(next)
        haptics.selection()
    }

    return (
        <View className='flex-row items-center justify-between'>
            <Text className='text-textPrimary font-medium'>Haptic feedback</Text>
            <Switch
                value={enabled}
                onValueChange={toggle}
                accessibilityLabel='Haptic feedback'
                trackColor={{ false: colors.border, true: colors.primary }}
                thumbColor={colors.textPrimary}
                ios_backgroundColor={colors.border}
            />
        </View>
    )
}
