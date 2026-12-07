import { View, Text, ScrollView } from 'react-native'
import { RARITY_LIST, type RarityOdds as RarityOddsMap } from '@idlerpg/shared'
import { GameDataUtil } from '@/util/game-data-util'

export function RarityOdds({ odds }: { odds: RarityOddsMap }) {
    return (
        <View className='gap-1'>
            <ScrollView
                className="max-h-20"
                contentContainerClassName="flex-row flex-wrap gap-2 justify-between"
                showsVerticalScrollIndicator={false}
                nestedScrollEnabled
            >
                {RARITY_LIST.filter((rarity) => rarity.id in odds).map((rarity) => (
                    <View key={rarity.id} className='flex-row items-center gap-1.5'>
                        <View className='w-3.5 h-3.5 rounded-full' style={{ backgroundColor: rarity.color }} />
                        <Text className="text-textSecondary text-sm">
                            {GameDataUtil.roundToSignificant(odds[rarity.id] * 100)}%
                        </Text>
                    </View>
                ))}
            </ScrollView>
        </View>
    )
}
