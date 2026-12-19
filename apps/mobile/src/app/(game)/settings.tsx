import { View } from 'react-native'
import type { ReactNode } from 'react'
import { Screen } from '@/components/primitives/Screen'
import { Card } from '@/components/primitives/Card'
import { SectionHeading } from '@/components/primitives/SectionHeading'
import LogoutCard from '@/components/game/LogoutCard'
import DeleteAccountCard from '@/components/game/DeleteAccountCard'
import PageHeader from '@/components/primitives/PageHeader'
import ProfilePictureSettings from '@/components/game/profile/ProfilePictureSettings'
import HapticsToggle from '@/components/game/HapticsToggle'
import NotificationsSetting from '@/components/game/NotificationsSetting'

function Section({ title, children }: { title: string; children: ReactNode }) {
    return (
        <Card className='gap-3'>
            <SectionHeading>{title}</SectionHeading>
            {children}
        </Card>
    )
}

export default function settings() {
    return (
       <Screen edges={['top', 'left', 'right']} className='gap-2'>
            <PageHeader name='Settings'/>
            <Section title='Profile'>
                <ProfilePictureSettings/>
            </Section>
            <Section title='Preferences'>
                <HapticsToggle/>
                <View className='border-t border-border h-1 mt-1'></View>
                <NotificationsSetting/>
            </Section>
            <Section title='Account'>
                <View className='gap-2'>
                    <LogoutCard/>
                    <DeleteAccountCard/>
                </View>
            </Section>
       </Screen>
    )
}
