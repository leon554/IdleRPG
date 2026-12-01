import { View } from 'react-native'
import { ProgressBar } from '@/components/primitives/ProgressBar'

export type RotationStat = {
    label: string
    value: number
    max: number
    met?: boolean
    unit?: string
}

const formatStat = (unit?: string) => (value: number, max: number) => `${value} / ${max}${unit ? ` ${unit}` : ""}`

const BARS_PER_ROW = 2

const toRows = <T,>(items: T[]): T[][] =>
    Array.from({ length: Math.ceil(items.length / BARS_PER_ROW) }, (_, i) => items.slice(i * BARS_PER_ROW, (i + 1) * BARS_PER_ROW))

export function RotationStatBars({ stats }: { stats: RotationStat[] }) {
    return (
        <View className='gap-3'>
            {toRows(stats).map((row) => (
                <View key={row.map((s) => s.label).join()} className='flex-row w-full gap-4'>
                    {row.map((stat) => (
                        <ProgressBar
                            key={stat.label}
                            value={stat.value}
                            max={stat.max}
                            showValue
                            label={stat.label}
                            size="sm"
                            variant={stat.met ? "success" : "primary"}
                            formatValue={formatStat(stat.unit)}
                            className={row.length === BARS_PER_ROW ? 'w-[48%]' : 'w-full'}
                        />
                    ))}
                </View>
            ))}
        </View>
    )
}
