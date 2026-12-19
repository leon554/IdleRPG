import { View, Text, Pressable } from 'react-native'
import { useMemo } from 'react'
import { router } from 'expo-router'
import { haptics } from '@/lib/haptics'
import { CATEGORIES, MAX_LEVEL, type CategoryId, type CategoryProgress } from '@idlerpg/shared'
import { ProgressBar } from '../primitives/ProgressBar'
import { CardSection } from '../primitives/CardSection'
import { GameDataUtil } from '@/util/game-data-util'

const SKILLS_PER_ROW = 2
const PROGRESS_SKILLS_PER_ROW = 1

export const MAX_TOTAL_LEVEL = GameDataUtil.CATEGORY_IDS.length * MAX_LEVEL

export type ProgressById = Partial<Record<string, CategoryProgress>>

export const progressFor = (all: ProgressById, id: CategoryId) =>
    all[id] ?? { categoryId: id, level: 1, xp: 0 }

export function PlayerTotals({ totalLevel, totalXp }: { totalLevel: number; totalXp: number }) {
    return (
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
    )
}

function toRows<T>(items: T[], rowSize: number): T[][] {
    const rows: T[][] = []
    for (let i = 0; i < items.length; i += rowSize) {
        rows.push(items.slice(i, i + rowSize))
    }
    return rows
}

type SkillSectionProps = {
    title: string
    ids: CategoryId[]
    progress: ProgressById
    showProgress?: boolean
}

export function SkillSection({ title, ids, progress, showProgress = false }: SkillSectionProps) {
    const perRow = showProgress ? PROGRESS_SKILLS_PER_ROW : SKILLS_PER_ROW
    const rows = useMemo(() => toRows(ids, perRow), [ids, perRow])

    return (
        <CardSection title={title}>
            <View className={showProgress ? 'gap-2.5' : 'gap-1'}>
                {rows.map(row => (
                    <View key={row.join()} className='flex-row gap-8'>
                        {row.map(id => (
                            <SkillLevel key={id} id={id} progress={progressFor(progress, id)} showProgress={showProgress} />
                        ))}
                        {row.length < perRow && <View className='flex-1' />}
                    </View>
                ))}
            </View>
        </CardSection>
    )
}

function SkillLevel({ id, progress, showProgress }: { id: CategoryId; progress: CategoryProgress; showProgress: boolean }) {
    const { level, xp } = progress
    const category = CATEGORIES[id]
    const maxed = level >= MAX_LEVEL
    const accessibilityLabel = `${category.name}, level ${level}${maxed ? ', max level' : ''}${showProgress ? `, ${xp} XP` : ''}`

    const content = (
        <View className='flex-row items-center justify-between'>
            <View className='shrink flex-row items-baseline gap-1.5'>
                <Text className='shrink text-sm text-textMuted' numberOfLines={1}>{category.name}</Text>
                {showProgress && (
                    <Text className='text-xs text-textMuted'>{GameDataUtil.formatCompactNumber(xp)} XP</Text>
                )}
            </View>
            <Text className='text-sm text-textSecondary'>
                Lv <Text className='font-semibold text-textSecondary'>{level}</Text>
            </Text>
        </View>
    )

    if (showProgress) {
        return (
            <View className='flex-1 gap-1' accessible accessibilityLabel={accessibilityLabel}>
                {content}
                <ProgressBar value={level} max={MAX_LEVEL} size='sm' />
            </View>
        )
    }

    const route = category.type === 'gathering'
        ? `/home/category-gathering-groups/${id}` as const
        : `/home/category-recipes/${id}` as const

    return (
        <Pressable
            className='flex-1 active:opacity-60'
            onPress={() => {
                haptics.tap()
                router.push(route)
            }}
            accessibilityRole='button'
            accessibilityLabel={accessibilityLabel}
        >
            {content}
        </Pressable>
    )
}
