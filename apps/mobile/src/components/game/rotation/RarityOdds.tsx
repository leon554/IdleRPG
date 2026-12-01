import { View, Text, ScrollView } from 'react-native'
import { CALCULATE_RARITIES_ODDS_SUM, type RarityDef } from '@idlerpg/shared/src/gameData'
import { GameDataUtil } from '@/util/game-data-util'

export function RarityOdds({ rarities }: { rarities: Record<string, RarityDef> }) {
    const oddsSum = CALCULATE_RARITIES_ODDS_SUM(rarities)

    return (
        <View className='gap-1 mt-2'>
            <ScrollView
                className="max-h-20"
                contentContainerClassName="flex-row flex-wrap gap-2 justify-between"
                showsVerticalScrollIndicator={false}
                nestedScrollEnabled
            >
                {Object.entries(rarities).map(([id, rarity]) => (
                    <View key={id} className='flex-row items-center gap-1.5'>
                        <View className='w-3 h-3 rounded-md' style={{ backgroundColor: rarity.color }} />
                        <Text className="text-textSecondary text-xs">
                            {GameDataUtil.roundToSignificant(rarity.odds / oddsSum * 100)}%
                        </Text>
                    </View>
                ))}
            </ScrollView>
        </View>
    )
}
