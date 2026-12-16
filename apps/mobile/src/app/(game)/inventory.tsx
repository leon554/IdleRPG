import { FlatList, RefreshControl, Text, View } from 'react-native'
import type { ItemStack } from '@idlerpg/shared'
import { Screen } from '@/components/primitives/Screen'
import PageHeader from '@/components/primitives/PageHeader'
import { LoadState } from '@/components/primitives/LoadState'
import { EmptyState } from '@/components/primitives/EmptyState'
import { useStore } from '@/lib/store'
import { inventoryStore, loadInventory, selectInventoryFull } from '@/stores/inventory'
import { colors } from '@/theme'
import { InventoryRow } from '@/components/game/inventory/InventoryRow'
import { InventorySpaceButton } from '@/components/game/inventory/InventorySpaceButton'
import { GameDataUtil } from '@/util/game-data-util'
import { Gold } from "@/components/game/Gold";
import { useRefresh } from '@/hooks/useRefresh'
import { useMemo, useState } from 'react'
import { SegmentedControl } from '@/components/primitives/SegmentedControl'
import { CompactToastAnchor } from '@/components/primitives/CompactToast'
import { sortInventory, INVENTORY_SORT_OPTIONS, type InventorySortId } from '@/components/game/inventory/inventorySort'

const stackKey = (s: ItemStack[]) =>
    `${s[0].type}:${s[0].type === 'resource' ? s[0].resource.id : s[0].equipment.id}`

export default function InventoryScreen() {
    const inventory = useStore(inventoryStore, (s) => s.inventory)
    const status = useStore(inventoryStore, (s) => s.status)
    const full = useStore(inventoryStore, selectInventoryFull)
    const { refreshing, onRefresh } = useRefresh(loadInventory)
    const [sort, setSort] = useState<InventorySortId>("tier")

    const stacks = useMemo(() => {
        if (!inventory) return []
        const groups = GameDataUtil.groupItemStacksByItemId([...inventory.resources, ...inventory.equipment])
        return sortInventory(groups, sort)
    }, [inventory, sort])

    if (!inventory) {
        return (
            <Screen edges={['top', 'left', 'right']} className="gap-2">
                <PageHeader name="Inventory" info="inventory" />
                <LoadState failed={status === 'error'} errorMessage="Couldn't load your inventory." onRetry={onRefresh} />
            </Screen>
        )
    }

    return (
        <Screen edges={['top', 'left', 'right']} className="gap-2">
            <PageHeader name="Inventory" info="inventory" />
            <SegmentedControl options={INVENTORY_SORT_OPTIONS} value={sort} onChange={setSort} />
            <View className="flex-1">
                <View className="shrink overflow-hidden rounded-md border border-border bg-surface">
                    <FlatList
                        data={stacks}
                        showsVerticalScrollIndicator={false}
                        keyExtractor={stackKey}
                        renderItem={({ item, index }) => <InventoryRow stacks={item} isLast={index === stacks.length - 1} />}
                        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
                        ListEmptyComponent={
                            <EmptyState title="Your inventory is empty" hint="Start a gathering task to collect resources." />
                        }
                    />
                </View>
            </View>

            <CompactToastAnchor>
                <View className="flex-row items-center justify-between rounded-md border border-border bg-surface p-2">
                    <View className="px-1">
                        <Gold amount={inventory.gold} className="text-xs text-textSecondary" />
                    </View>
                    <View className="flex-row items-center gap-1.5 px-1">
                        <Text className="text-xs text-textMuted">
                            Space <Text className={full ? "text-danger" : "text-textSecondary"}>{inventory.usedSpace} / {inventory.maxSpace}</Text>
                            {full && <Text className="text-danger"> · Full</Text>}
                        </Text>
                        <InventorySpaceButton />
                    </View>
                </View>
            </CompactToastAnchor>
        </Screen>
    )
}
