import { Screen } from '@/components/primitives/Screen'
import LogoutCard from '@/components/game/LogoutCard'
import PageHeader from '@/components/primitives/PageHeader'
import ProfilePictureSettings from '@/components/game/profile/ProfilePictureSettings'

export default function settings() {
    return (
       <Screen className='gap-2'>
            <PageHeader name='Settings'/>
            <ProfilePictureSettings/>
            <LogoutCard/>
       </Screen>
    )
}
