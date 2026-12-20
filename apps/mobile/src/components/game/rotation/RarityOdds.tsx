import { View, Text, ScrollView } from 'react-native'
import { RARITY_LIST, type RarityOdds as RarityOddsMap } from '@idlerpg/shared'
import { GameDataUtil } from '@/util/game-data-util'
import { InfoButton } from '@/components/primitives/InfoButton'
import { SectionHeading } from '@/components/primitives/SectionHeading'

export function RarityOdds({ odds }: { odds: RarityOddsMap }) {
    return (
        <View className='gap-1.5'>
            <View className="flex-row items-center gap-1.5">
                <SectionHeading>Odds</SectionHeading>
                <InfoButton topic="rarityOdds" size={14} />
            </View>
            <ScrollView
                className="max-h-20"
                contentContainerClassName="flex-row flex-wrap gap-2 gap-y-2"
                showsVerticalScrollIndicator={false}
                nestedScrollEnabled
            >
                {RARITY_LIST.filter((rarity) => rarity.id in odds).map((rarity) => (
                    <View key={rarity.id} className=' flex-row items-center justify-between gap-1.5 px-1.5 py-0.5 bg-surfaceRaised rounded-md border border-border'>
                        <Text className="text-xs" style={{ color: rarity.color }}>
                            {GameDataUtil.roundToSignificant((odds[rarity.id] ?? 0) * 100)}%
                        </Text>
                    </View>
                ))}
            </ScrollView>
        </View>
    )
}
