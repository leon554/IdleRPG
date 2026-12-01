import { FlatList, RefreshControl, Text, View } from 'react-native'
import type { ItemStack } from '@idlerpg/shared'
import { Screen } from '@/components/primitives/Screen'
import PageHeader from '@/components/primitives/PageHeader'
import { Card } from '@/components/primitives/Card'
import { LoadState } from '@/components/primitives/LoadState'
import { useStore } from '@/lib/store'
import { inventoryStore, loadInventory, selectInventoryFull } from '@/stores/inventory'
import { colors } from '@/theme'
import { InventoryRow } from '@/components/game/inventory/InvetoryRow'
import { GameDataUtil } from '@/util/game-data-util'
import { Gold } from "@/components/game/Gold";
import { useRefresh } from '@/hooks/useRefresh'

const stackKey = (s: ItemStack[]) =>
    `${s[0].type}:${s[0].type === 'resource' ? s[0].resource.id : s[0].equipment.id}`

export default function InventoryScreen() {
    const inventory = useStore(inventoryStore, (s) => s.inventory)
    const status = useStore(inventoryStore, (s) => s.status)
    const full = useStore(inventoryStore, selectInventoryFull)
    const { refreshing, onRefresh } = useRefresh(loadInventory)

    if (!inventory) {
        return (
            <Screen className="gap-3">
                <PageHeader name="Inventory" />
                <LoadState failed={status === 'error'} errorMessage="Couldn't load your inventory." onRetry={onRefresh} />
            </Screen>
        )
    }

    const stacks = GameDataUtil.groupItemStacksByItemId([...inventory.resources, ...inventory.equipment])

    return (
        <Screen className="gap-3">
            <PageHeader name="Inventory" />

            <Card className="flex-row justify-between items-center">
                <View>
                    <Gold amount={inventory.gold} className="text-textMuted text-xs font-medium" />
                </View>
                <View className="items-end">
                    <Text className={`text-xs font-medium ${full ? "text-danger" : "text-textMuted"}`}>
                        Space {inventory.usedSpace} / {inventory.maxSpace}{full ? " · Full" : ""}
                    </Text>
                </View>
            </Card>

            <FlatList
                data={stacks}
                showsVerticalScrollIndicator={false}
                keyExtractor={stackKey}
                renderItem={({ item, index }) => <InventoryRow stacks={item} isLast={index === stacks.length - 1} />}
                className="grow-0 rounded-md border border-border bg-surface"
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
                ListEmptyComponent={
                    <View className="px-4 py-6 items-center gap-1">
                        <Text className="text-textSecondary">Your inventory is empty</Text>
                        <Text className="text-textMuted text-xs text-center">
                            Start a gathering task and claim it to collect resources.
                        </Text>
                    </View>
                }
            />
        </Screen>
    )
}
