import { Text, View } from 'react-native'
import Entypo from '@expo/vector-icons/Entypo'
import { RelativePathString, router } from 'expo-router'
import { colors } from '@/theme'
import { Card } from './Card'

interface GoToCardProps {
    name: string
    route: string
    label?: string
}

export default function GoToCard({ name, route, label }: GoToCardProps) {
    return (
        <Card className='flex-row justify-between items-center p-3'
            onPress={() => router.push(route as RelativePathString)}
        >
            <View className='flex-row items-center gap-2'>
                <Text className='text-textPrimary font-medium'>
                    {name}
                </Text>
                {label && <Text className='text-xs text-textMuted'>{label}</Text>}
            </View>
            <Entypo name='chevron-right' size={20} color={colors.textMuted} />
        </Card>
    )
}
