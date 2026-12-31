import { View, Text, Pressable } from 'react-native'
import { useMemo } from 'react'
import { completedQuestCount } from '@idlerpg/shared'
import { Card } from '../primitives/Card'
import { PixelCircle } from '../primitives/PixelCircle'
import { Collapsible, ExpandChevron, useExpandProgress } from '../primitives/Collapsible'
import { PlayerTotals, SkillSection, progressFor } from './SkillSection'
import { QuestCompletion } from './QuestCompletion'
import { useAuth } from '@/providers/AuthProvider'
import { GameDataUtil } from '@/util/game-data-util'
import { useStore } from '@/lib/store'
import { haptics } from '@/lib/haptics'
import { progressStore } from '@/stores/progress'
import { questStore } from '@/stores/quests'
import { playerCardExpandedStore, setPlayerCardExpanded } from '@/stores/playerCard'

const { CATEGORY_IDS, GATHERING_CATEGORY_IDS, CRAFTING_CATEGORY_IDS } = GameDataUtil

const SECTIONS = [
    { title: 'Gathering', ids: GATHERING_CATEGORY_IDS },
    { title: 'Crafting', ids: CRAFTING_CATEGORY_IDS },
]

export default function PlayerCard() {
    const auth = useAuth()
    const progress = useStore(progressStore, p => p.progress)
    const questProgress = useStore(questStore, q => q.quests?.userProgress)
    const expanded = useStore(playerCardExpandedStore, s => s.value)
    const expandProgress = useExpandProgress(expanded)

    const { totalLevel, totalXp } = useMemo(() => CATEGORY_IDS.reduce(
        (acc, id) => {
            const p = progressFor(progress, id)
            return { totalLevel: acc.totalLevel + p.level, totalXp: acc.totalXp + p.xp }
        },
        { totalLevel: 0, totalXp: 0 },
    ), [progress])

    const questsCompleted = useMemo(() => questProgress ? completedQuestCount(questProgress) : null, [questProgress])

    const name = GameDataUtil.capitalize(auth.user?.userName ?? 'Adventurer')

    const toggle = () => {
        haptics.selection()
        setPlayerCardExpanded(!expanded)
    }

    return (
        <Card className='p-3'>
            <Pressable
                onPress={toggle}
                accessibilityRole='button'
                accessibilityState={{ expanded }}
                accessibilityHint={expanded ? 'Hide quest and level breakdown' : 'Show quest and level breakdown'}
                className='flex-row items-center gap-3'
            >
                <PixelCircle profileString={auth.user?.profileString ?? ''} size={48} />
                <View className='flex-1 gap-0.5'>
                    <Text className='text-base font-semibold text-textPrimary' numberOfLines={1}>{name}</Text>
                    <PlayerTotals totalLevel={totalLevel} totalXp={totalXp} />
                </View>
                <ExpandChevron progress={expandProgress} />
            </Pressable>

            <Collapsible progress={expandProgress}>
                <View className='gap-2.5 pt-2.5'>
                    <QuestCompletion completed={questsCompleted} />
                    {SECTIONS.map(section => (
                        <SkillSection key={section.title} title={section.title} ids={section.ids} progress={progress} />
                    ))}
                </View>
            </Collapsible>
        </Card>
    )
}
