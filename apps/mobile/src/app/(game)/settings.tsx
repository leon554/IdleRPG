import { ScrollView, View } from 'react-native'
import type { ReactNode } from 'react'
import { Screen } from '@/components/primitives/Screen'
import { Card } from '@/components/primitives/Card'
import { SectionHeading } from '@/components/primitives/SectionHeading'
import LogoutCard from '@/components/game/LogoutCard'
import DeleteAccountCard from '@/components/game/DeleteAccountCard'
import PageHeader from '@/components/primitives/PageHeader'
import ProfileSettings from '@/components/game/profile/ProfileSettings'
import HapticsToggle from '@/components/game/HapticsToggle'
import NotificationsSetting from '@/components/game/NotificationsSetting'
import ToastsToggle from '@/components/game/ToastsToggle'
import CompactToastsToggle from '@/components/game/CompactToastsToggle'
import HelpLinks from '@/components/game/HelpLinks'
import DiscordCard from '@/components/game/DiscordCard'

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
          <View className='flex-1 rounded-md overflow-hidden'>
          <ScrollView showsVerticalScrollIndicator={false} contentContainerClassName='gap-2'>
            <Card>
                <ProfileSettings/>
            </Card>
            <Section title='Preferences'>
                <HapticsToggle/>
                <View className='border-t border-border h-1 mt-1'></View>
                <ToastsToggle/>
                <View className='border-t border-border h-1 mt-1'></View>
                <CompactToastsToggle/>
                <View className='border-t border-border h-1 mt-1'></View>
                <NotificationsSetting/>
            </Section>
            <DiscordCard/>
            <Section title='Help & legal'>
                <HelpLinks/>
            </Section>
            <Section title='Account'>
                <View className='flex-row gap-2'>
                    <LogoutCard/>
                    <DeleteAccountCard/>
                </View>
            </Section>
          </ScrollView>
          </View>
       </Screen>
    )
}
