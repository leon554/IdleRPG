import { Fragment } from 'react'
import { View } from 'react-native'
import { LinkRow } from '@/components/primitives/LinkRow'
import { openSitePage, type SitePage } from '@/lib/siteLinks'

const LINKS: { page: SitePage; label: string; hint: string }[] = [
    { page: 'support', label: 'Support', hint: 'Get help, report a bug or a player' },
    { page: 'rules', label: 'Game rules', hint: 'What is and isn\'t allowed' },
    { page: 'terms', label: 'Terms of service', hint: 'The agreement for playing Idlesmith' },
    { page: 'privacy', label: 'Privacy policy', hint: 'What data we keep and why' },
]

export default function HelpLinks() {
    return (
        <>
            {LINKS.map((link, index) => (
                <Fragment key={link.page}>
                    {index > 0 && <View className='border-t border-border h-1 mt-1'></View>}
                    <LinkRow label={link.label} hint={link.hint} onPress={() => openSitePage(link.page)} />
                </Fragment>
            ))}
        </>
    )
}
