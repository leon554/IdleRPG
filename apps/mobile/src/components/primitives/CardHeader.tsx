import type { ReactNode } from 'react'
import { View } from 'react-native'
import type { HelpTopic } from '@/content/help'
import { InfoButton } from './InfoButton'
import { SectionHeading } from './SectionHeading'

type CardHeaderProps = {
    title: string
    info?: HelpTopic
    right?: ReactNode
}

export function CardHeader({ title, info, right }: CardHeaderProps) {
    return (
        <View className='flex-row items-center justify-between gap-2'>
            <View className='flex-row items-center gap-1.5 shrink'>
                <SectionHeading>{title}</SectionHeading>
                {info && <InfoButton topic={info} size={12} />}
            </View>
            {right}
        </View>
    )
}
