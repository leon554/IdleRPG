import { Text, View } from 'react-native'
import { Card } from './Card'
import Entypo from '@expo/vector-icons/Entypo';
import { RelativePathString, router } from 'expo-router';

interface GoToCardProps{
    name: string,
    route: string,
    label?: string
}
export default function GoToCard({name, route, label}: GoToCardProps) {
    return (
        <Card className='flex-row justify-between items-center p-3'
            onPress={() => router.push(route as RelativePathString)}
        >
            <View className='flex-row items-center gap-2'>
                <Text className='text-textSecondary font-medium'>
                    {name}
                </Text>
                {label && <Text className='text-xs text-textMuted'>{label}</Text>}
            </View>
           <Entypo name="chevron-right" size={24} className='text-textSecondary'/>
        </Card>
    )
}