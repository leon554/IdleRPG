import { Card } from '@/components/primitives/Card'
import { useStore } from '@/lib/store'
import { marketStore } from '@/stores/market'
import { GameDataUtil } from '@/util/game-data-util'
import { View, Text } from 'react-native'

export default function MarketStatsCard() {
    const marketStats = useStore(marketStore, s => s.marketStats)

    return (
        <Card className='p-3 gap-1.5 flex-row items-center justify-between'>
            <Text className='mb-0.5 text-[10px] font-semibold uppercase tracking-wider text-textMuted'>
                Market Volume (24h)
            </Text>
            <View className='flex-row gap-3 justify-between'>
                <Text className='text-textSecondary text-xs'>
                    <Text className='text-textMuted'>Gold </Text>{GameDataUtil.formatCompactNumber(marketStats?.goldCount ?? 0)}
                </Text>
                <Text className='text-textSecondary text-xs'>
                    <Text className='text-textMuted'>Items </Text>{GameDataUtil.formatCompactNumber(marketStats?.itemCount ?? 0)}
                </Text>
                <Text className='text-textSecondary text-xs'>
                    <Text className='text-textMuted'>Trades </Text>{GameDataUtil.formatCompactNumber(marketStats?.tradeCount ?? 0)}
                </Text>
            </View>
        </Card>
    )
}