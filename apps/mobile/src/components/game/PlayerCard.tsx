import { View, Text, Pressable } from 'react-native'
import { useMemo } from 'react'
import { router } from 'expo-router'
import { CATEGORIES, MAX_LEVEL, type CategoryId } from '@idlerpg/shared/src/gameData'
import type { CategoryProgress } from '@idlerpg/shared'
import { Card } from '../primitives/Card'
import { useAuth } from '@/providers/AuthProvider'
import { GameDataUtil } from '@/util/game-data-util'
import { useStore } from '@/lib/store'
import { progressStore } from '@/stores/progress'

const CATEGORY_IDS = Object.keys(CATEGORIES) as CategoryId[]
const GATHERING = CATEGORY_IDS.filter(id => CATEGORIES[id].type === 'gathering')
const CRAFTING = CATEGORY_IDS.filter(id => CATEGORIES[id].type === 'crafting')
const MAX_TOTAL_LEVEL = CATEGORY_IDS.length * MAX_LEVEL

const progressFor = (all: Partial<Record<string, CategoryProgress>>, id: CategoryId) =>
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
                <View className='h-12 w-12 items-center justify-center rounded-full bg-primary'>
                    <Text className='text-xl font-bold text-onPrimary'>{name.charAt(0)}</Text>
                </View>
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

            <View className='flex-row border-t border-border pt-3'>
                <SkillColumn title='Gathering' ids={GATHERING} progress={progress} />
                <View className='mx-4 w-px bg-border' />
                <SkillColumn title='Crafting' ids={CRAFTING} progress={progress} />
            </View>
        </Card>
    )
}

function SkillColumn({ title, ids, progress }: { title: string; ids: CategoryId[]; progress: Partial<Record<string, CategoryProgress>> }) {
    return (
        <View className='flex-1 gap-1'>
            <Text className='mb-0.5 text-[10px] font-semibold uppercase tracking-wider text-textMuted'>{title}</Text>
            {ids.map(id => <SkillLevel key={id} id={id} level={progressFor(progress, id).level} />)}
        </View>
    )
}

function SkillLevel({ id, level }: { id: CategoryId; level: number }) {
    const category = CATEGORIES[id]
    const maxed = level >= MAX_LEVEL || id === 'mining' // TEMP preview

    const route = category.type === 'gathering'
        ? `/home/category-gathering-groups/${id}` as const
        : `/home/category-recipes/${id}` as const

    return (
        <Pressable
            className='flex-row items-center justify-between py-0.5 active:opacity-60'
            onPress={() => router.push(route)}
            accessibilityRole='button'
            accessibilityLabel={`${category.name}, level ${level}${maxed ? ', max level' : ''}`}
        >
            <Text className={`text-sm text-textSecondary`} numberOfLines={1}>{category.name}</Text>
            <Text className={`text-sm 'text-textMuted text-textSecondary`}>
                Lv <Text className={`font-semibold text-textSecondary`}>{level}</Text>
            </Text>
        </Pressable>
    )
}
