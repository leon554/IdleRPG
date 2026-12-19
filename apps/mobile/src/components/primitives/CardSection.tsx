import type { ReactNode } from 'react'
import { View } from 'react-native'
import { SectionHeading } from './SectionHeading'

type CardSectionProps = {
    title: string
    divided?: boolean
    children: ReactNode
}

export function CardSection({ title, divided = true, children }: CardSectionProps) {
    return (
        <View className={`gap-1.5 ${divided ? 'border-t border-border pt-2.5' : ''}`}>
            <SectionHeading>{title}</SectionHeading>
            {children}
        </View>
    )
}
