import { Text } from 'react-native'

export function SectionHeading({ children }: { children: React.ReactNode }) {
    return (
        <Text accessibilityRole="header" className="text-[10px] font-semibold uppercase tracking-wider text-textMuted">
            {children}
        </Text>
    )
}
