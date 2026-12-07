import { Screen } from '@/components/primitives/Screen'
import LogoutCard from '@/components/game/LogoutCard'
import DeleteAccountCard from '@/components/game/DeleteAccountCard'
import PageHeader from '@/components/primitives/PageHeader'
import ProfilePictureSettings from '@/components/game/profile/ProfilePictureSettings'
import { View } from 'react-native'

export default function settings() {
    return (
       <Screen className='gap-2'>
            <PageHeader name='Settings'/>
            <ProfilePictureSettings/>
            <View className='border-t border-border'></View>
            <LogoutCard/>
            <DeleteAccountCard/>
       </Screen>
    )
}
