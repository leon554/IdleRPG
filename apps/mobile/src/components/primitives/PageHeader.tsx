import { Text, Pressable, View } from 'react-native'
import { router, type Href } from 'expo-router'
import Entypo from '@expo/vector-icons/Entypo'
import { colors } from '@/theme'
import { haptics } from '@/lib/haptics'
import { Card } from './Card'
import { InfoButton } from './InfoButton'
import type { HelpTopic } from '@/content/help'

interface Props {
    name: string
    backTo?: Href
    info?: HelpTopic
}

export default function PageHeader({ name, backTo, info }: Props) {
    const goBack = () => {
        haptics.tap()
        if (router.canGoBack()) router.back()
        else if (backTo) router.replace(backTo)
    }

    return (
        <Card className='flex-row items-center px-2 py-1.5 h-10'>
            <View className='w-8'>
                {backTo && (
                    <Pressable
                        onPress={goBack}
                        hitSlop={12}
                        accessibilityRole='button'
                        accessibilityLabel='Go back'
                        className='active:opacity-60'
                    >
                        <Entypo name='chevron-left' size={20} color={colors.textSecondary} />
                    </Pressable>
                )}
            </View>
            <Text className='flex-1 text-base font-bold text-textPrimary text-center' numberOfLines={1}>
                {name}
            </Text>
            <View className='w-8 items-end'>
                {info && <InfoButton topic={info} />}
            </View>
        </Card>
    )
}
