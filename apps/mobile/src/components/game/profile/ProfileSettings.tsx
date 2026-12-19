import { useState } from 'react'
import { View, Text } from 'react-native'
import { useAuth } from '@/providers/AuthProvider'
import { Button } from '@/components/primitives/Button'
import { PixelCircle } from '@/components/primitives/PixelCircle'
import { GameDataUtil } from '@/util/game-data-util'
import EditAvatarModal from './EditAvatarModal'

export default function ProfileSettings() {
    const { user } = useAuth()
    const [editing, setEditing] = useState(false)

    const name = GameDataUtil.capitalize(user?.userName ?? 'Adventurer')

    return (
        <View className='flex-row items-center gap-3'>
            <PixelCircle profileString={user?.profileString ?? ''} size={44}/>
            <Text className='flex-1 text-textPrimary text-base font-semibold' numberOfLines={1}>
                {name}
            </Text>
            <Button title='Edit' size='sm' variant='secondary' className='self-center' onPress={() => setEditing(true)}/>
            <EditAvatarModal visible={editing} onClose={() => setEditing(false)}/>
        </View>
    )
}
