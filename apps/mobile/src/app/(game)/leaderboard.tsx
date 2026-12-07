import { useCallback } from 'react'
import { FlatList, RefreshControl, Text, View } from 'react-native'
import { useFocusEffect } from 'expo-router'
import { Screen } from '@/components/primitives/Screen'
import PageHeader from '@/components/primitives/PageHeader'
import { Card } from '@/components/primitives/Card'
import { LoadState } from '@/components/primitives/LoadState'
import { EmptyState } from '@/components/primitives/EmptyState'
import { toast } from '@/components/primitives/Toast'
import { LeaderboardRow } from '@/components/game/leaderboard/LeaderboardRow'
import { useStore } from '@/lib/store'
import { errorMessage } from '@/lib/api-service-layer/errors'
import { useRefresh } from '@/hooks/useRefresh'
import { leaderboardStore, loadLeaderboard } from '@/stores/leaderboard'
import { colors } from '@/theme'

export default function LeaderboardScreen() {
    const leaderboard = useStore(leaderboardStore, (s) => s.leaderboard)
    const status = useStore(leaderboardStore, (s) => s.status)
    const { refreshing, onRefresh } = useRefresh(loadLeaderboard)

    useFocusEffect(useCallback(() => {
        loadLeaderboard().catch((error) => toast.error(errorMessage(error)))
    }, []))

    if (!leaderboard) {
        return (
            <Screen edges={['top', 'left', 'right']} className="gap-2">
                <PageHeader name="Leaderboard" info="leaderboard" />
                <LoadState failed={status === 'error'} errorMessage="Couldn't load the leaderboard." onRetry={onRefresh} />
            </Screen>
        )
    }

    const { top, me } = leaderboard
    const meOutsideTop = me !== null && !top.some((entry) => entry.userId === me.userId)

    return (
        <Screen edges={['top', 'left', 'right']} className="gap-2">
            <PageHeader name="Leaderboard" info="leaderboard" />

            {meOutsideTop && (
                <Card className="overflow-hidden p-0">
                    <LeaderboardRow entry={me} isMe />
                </Card>
            )}

            <View className="shrink overflow-hidden rounded-md border border-border bg-surface">
                <FlatList
                    data={top}
                    showsVerticalScrollIndicator={false}
                    keyExtractor={(entry) => entry.userId}
                    renderItem={({ item, index }) => (
                        <LeaderboardRow entry={item} isMe={item.userId === me?.userId} isLast={index === top.length - 1} />
                    )}
                    refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
                    ListEmptyComponent={
                        <EmptyState title="No players ranked yet" />
                    }
                />
            </View>
        </Screen>
    )
}
