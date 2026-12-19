import type { ReactNode } from 'react'
import { Pressable, Text, View } from 'react-native'
import Entypo from '@expo/vector-icons/Entypo'
import { colors } from '@/theme'
import { haptics } from '@/lib/haptics'
import { Card } from './Card'

export type NavListItem = {
    key: string
    name: string
    label?: string
    icon?: ReactNode
    onPress: () => void
}

export default function NavList({ items }: { items: NavListItem[] }) {
    return (
        <Card className='p-0 overflow-hidden'>
            {items.map((item, index) => (
                <Pressable
                    key={item.key}
                    onPress={() => {
                        haptics.tap()
                        item.onPress()
                    }}
                    accessibilityRole='button'
                    className={`flex-row items-center justify-between px-3 py-3.5 active:bg-surfaceRaised ${index > 0 ? 'border-t border-border' : ''}`}
                >
                    <View className='flex-row items-center gap-2'>
                        {item.icon}
                        <Text className='text-textPrimary font-medium'>{item.name}</Text>
                        {item.label && <Text className='text-xs text-textMuted'>{item.label}</Text>}
                    </View>
                    <Entypo name='chevron-right' size={20} color={colors.textMuted} />
                </Pressable>
            ))}
        </Card>
    )
}
