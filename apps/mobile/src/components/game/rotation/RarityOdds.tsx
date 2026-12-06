import { View, Text, ScrollView } from 'react-native'
import { RARITY_LIST } from '@idlerpg/shared/src/gameData'
import type { RarityOdds as RarityOddsMap } from '@idlerpg/shared/src/rarityOdds'
import { GameDataUtil } from '@/util/game-data-util'

export function RarityOdds({ odds }: { odds: RarityOddsMap }) {
    return (
        <View className='gap-1 mt-2'>
            <ScrollView
                className="max-h-20"
                contentContainerClassName="flex-row flex-wrap gap-2 justify-between"
                showsVerticalScrollIndicator={false}
                nestedScrollEnabled
            >
                {RARITY_LIST.filter((rarity) => rarity.id in odds).map((rarity) => (
                    <View key={rarity.id} className='flex-row items-center gap-1.5'>
                        <View className='w-3 h-3 rounded-md' style={{ backgroundColor: rarity.color }} />
                        <Text className="text-textSecondary text-xs">
                            {GameDataUtil.roundToSignificant(odds[rarity.id] * 100)}%
                        </Text>
                    </View>
                ))}
            </ScrollView>
        </View>
    )
}
