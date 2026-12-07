import { View, Text, Pressable } from 'react-native'
import { useMemo } from 'react'
import { router } from 'expo-router'
import { CATEGORIES, MAX_LEVEL, type CategoryId, type CategoryProgress } from '@idlerpg/shared'
import { Card } from '../primitives/Card'
import { PixelCircle } from '../primitives/PixelCircle'
import { useAuth } from '@/providers/AuthProvider'
import { GameDataUtil } from '@/util/game-data-util'
import { useStore } from '@/lib/store'
import { progressStore } from '@/stores/progress'

const { CATEGORY_IDS, GATHERING_CATEGORY_IDS, CRAFTING_CATEGORY_IDS } = GameDataUtil
const MAX_TOTAL_LEVEL = CATEGORY_IDS.length * MAX_LEVEL
const SKILLS_PER_ROW = 2

type ProgressById = Partial<Record<string, CategoryProgress>>

const progressFor = (all: ProgressById, id: CategoryId) =>
    all[id] ?? { categoryId: id, level: 1, xp: 0 }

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
                    <View className='flex-row items-center gap-2'>
                        <Text className='text-xs text-textSecondary'>
                            Total Lv <Text className='font-semibold text-textPrimary'>{totalLevel}</Text>
                            <Text className='text-textMuted'> / {MAX_TOTAL_LEVEL}</Text>
                        </Text>
                        <Text className='text-xs text-textMuted'>·</Text>
                        <Text className='text-xs text-textSecondary'>
                            <Text className='font-semibold text-textPrimary'>{GameDataUtil.formatCompactNumber(totalXp)}</Text> XP
                        </Text>
                    </View>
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

function toRows<T>(items: T[], rowSize: number): T[][] {
    const rows: T[][] = []
    for (let i = 0; i < items.length; i += rowSize) {
        rows.push(items.slice(i, i + rowSize))
    }
    return rows
}

function SkillSection({ title, ids, progress }: { title: string; ids: CategoryId[]; progress: ProgressById }) {
    const rows = useMemo(() => toRows(ids, SKILLS_PER_ROW), [ids])

    return (
        <View className='gap-1'>
            <Text className='mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-textSecondary'>{title}</Text>
            {rows.map(row => (
                <View key={row.join()} className='flex-row gap-8'>
                    {row.map(id => <SkillLevel key={id} id={id} level={progressFor(progress, id).level} />)}
                    {row.length < SKILLS_PER_ROW && <View className='flex-1' />}
                </View>
            ))}
        </View>
    )
}

function SkillLevel({ id, level }: { id: CategoryId; level: number }) {
    const category = CATEGORIES[id]
    const maxed = level >= MAX_LEVEL

    const route = category.type === 'gathering'
        ? `/home/category-gathering-groups/${id}` as const
        : `/home/category-recipes/${id}` as const

    return (
        <Pressable
            className='flex-1 flex-row items-center justify-between active:opacity-60'
            onPress={() => router.push(route)}
            accessibilityRole='button'
            accessibilityLabel={`${category.name}, level ${level}${maxed ? ', max level' : ''}`}
        >
            <Text className='shrink text-sm text-textMuted' numberOfLines={1}>{category.name}</Text>
            <Text className='text-sm text-textSecondary'>
                Lv <Text className='font-semibold text-textSecondary'>{level}</Text>
            </Text>
        </Pressable>
    )
}
