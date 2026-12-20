import { Switch, Text, View } from 'react-native'
import { colors } from '@/theme'

type ToggleRowProps = {
    label: string
    hint?: string
    value: boolean
    onValueChange: (next: boolean) => void
}

export function ToggleRow({ label, hint, value, onValueChange }: ToggleRowProps) {
    return (
        <View className='flex-row items-center justify-between gap-3'>
            <View className='flex-1'>
                <Text className='text-textPrimary font-medium'>{label}</Text>
                {hint ? <Text className='text-textMuted text-xs mt-0.5'>{hint}</Text> : null}
            </View>
            <Switch
                value={value}
                onValueChange={onValueChange}
                accessibilityLabel={label}
                accessibilityHint={hint}
                trackColor={{ false: colors.border, true: colors.primary }}
                thumbColor={colors.textPrimary}
                ios_backgroundColor={colors.border}
            />
        </View>
    )
}
