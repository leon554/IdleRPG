import { View, Text } from 'react-native'
import { useMemo } from 'react'
import { Card } from '../primitives/Card'
import { PixelCircle } from '../primitives/PixelCircle'
import { PlayerTotals, SkillSection, progressFor } from './SkillSection'
import { useAuth } from '@/providers/AuthProvider'
import { GameDataUtil } from '@/util/game-data-util'
import { useStore } from '@/lib/store'
import { progressStore } from '@/stores/progress'

const { CATEGORY_IDS, GATHERING_CATEGORY_IDS, CRAFTING_CATEGORY_IDS } = GameDataUtil

export default function PlayerCard() {
    const auth = useAuth()
    const progress = useStore(progressStore, p => p.progress)

    const { totalLevel, totalXp } = useMemo(() => CATEGORY_IDS.reduce(
        (acc, id) => {
            const p = progressFor(progress, id)
            return { totalLevel: acc.totalLevel + p.level, totalXp: acc.totalXp + p.xp }
        },
        { totalLevel: 0, totalXp: 0 },
    ), [progress])

    const name = GameDataUtil.capitalize(auth.user?.userName ?? 'Adventurer')

    return (
        <Card className='gap-3 p-3'>
            <View className='flex-row items-center gap-3'>
                <PixelCircle profileString={auth.user?.profileString ?? ''} size={48} />
                <View className='flex-1 gap-0.5'>
                    <Text className='text-base font-semibold text-textPrimary' numberOfLines={1}>{name}</Text>
                    <PlayerTotals totalLevel={totalLevel} totalXp={totalXp} />
                </View>
            </View>

            <View className='border-t border-border pt-3'>
                <SkillSection title='Gathering' ids={GATHERING_CATEGORY_IDS} progress={progress} />
            </View>
            <View className='border-t border-border pt-3'>
                <SkillSection title='Crafting' ids={CRAFTING_CATEGORY_IDS} progress={progress} />
            </View>
        </Card>
    )
}
