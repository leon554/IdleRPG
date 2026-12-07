import { Text } from 'react-native'
import { useStore } from '@/lib/store'
import { marketStore } from '@/stores/market'
import { GameDataUtil } from '@/util/game-data-util'

export default function MarketStatsLine() {
    const marketStats = useStore(marketStore, s => s.marketStats)
    const compact = (n: number | undefined) => GameDataUtil.formatCompactNumber(n ?? 0)

    return (
        <Text className='px-1 text-xs text-textMuted'>
            24h · <Text className='text-textSecondary'>{compact(marketStats?.goldCount)}</Text> gold
            {' · '}<Text className='text-textSecondary'>{compact(marketStats?.itemCount)}</Text> items
            {' · '}<Text className='text-textSecondary'>{compact(marketStats?.tradeCount)}</Text> trades
        </Text>
    )
}
