import { Text, Pressable, View } from 'react-native'
import { router, type Href } from 'expo-router'
import Entypo from '@expo/vector-icons/Entypo'
import { colors } from '@/theme'
import { Card } from './Card'

interface Props {
    name: string
    backTo?: Href
}

export default function PageHeader({ name, backTo }: Props) {
    const goBack = () => {
        if (router.canGoBack()) router.back()
        else if (backTo) router.replace(backTo)
    }

    return (
        <Card className='flex-row items-center px-2 py-1.5'>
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
            <View className='w-8' />
        </Card>
    )
}
