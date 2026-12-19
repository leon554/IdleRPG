import type { ComponentProps } from 'react'
import { Pressable } from 'react-native'
import Feather from '@expo/vector-icons/Feather'
import { colors } from '@/theme'
import { haptics } from '@/lib/haptics'

type IconButtonProps = {
    icon: ComponentProps<typeof Feather>['name']
    onPress: () => void
    accessibilityLabel: string
    size?: number
    color?: string
}

export function IconButton({ icon, onPress, accessibilityLabel, size = 16, color = colors.textMuted }: IconButtonProps) {
    return (
        <Pressable
            onPress={() => {
                haptics.tap()
                onPress()
            }}
            hitSlop={10}
            accessibilityRole='button'
            accessibilityLabel={accessibilityLabel}
            className='active:opacity-60'
        >
            <Feather name={icon} size={size} color={color} />
        </Pressable>
    )
}
