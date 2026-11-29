import { Card } from "@/components/primitives/Card";
import { GameDataUtil } from "@/util/game-data-util";
import { ItemStack } from "@idlerpg/shared";
import { useState } from "react";
import { View, Text } from "react-native";
import { InventoryItemModal, stackName } from "./InventoryItemModal";
import { ItemIcon, itemRefOf } from "../item/ItemIcon";


function RarityDots({ stacks }: { stacks: ItemStack[] }) {
    const sorted = [...stacks].sort((a, b) => a.rarity.tier - b.rarity.tier)

    return (
        <View className="flex-row gap-1">
            {sorted.map((s) => (
                <View key={s.rarity.id} className="w-2 h-2 rounded-full" style={{ backgroundColor: s.rarity.color }} />
            ))}
        </View>
    )
}
export function InventoryRow({ stacks, isLast }: { stacks: ItemStack[]; isLast: boolean }) {
    const [open, setOpen] = useState(false)
    const total = stacks.reduce((sum, s) => sum + s.quantity, 0)
    // The row's frame shows the best rarity owned; the dots underneath list them all
    const rarest = stacks.reduce((best, s) => (s.rarity.tier > best.rarity.tier ? s : best))

    return (
        <>
            <Card variant="none" className={`gap-2 px-4 py-3 ${isLast ? '' : 'border-b border-border'}`}
                onPress={() => setOpen(true)}
            >
                <View className="flex-row items-center gap-3">
                    <ItemIcon item={itemRefOf(stacks[0])} rarity={rarest.rarity} size={48} />
                    <View className="flex-1 gap-2">
                        <View className="flex-row items-center justify-between gap-3">
                            <Text className="text-textPrimary text-md font-medium flex-1" numberOfLines={1}>
                                {stackName(stacks[0])}
                            </Text>
                            <Text className="text-textSecondary text-sm">
                                {GameDataUtil.formatCompactNumber(total)}
                            </Text>
                        </View>
                        <RarityDots stacks={stacks} />
                    </View>
                </View>
            </Card>
            {open && <InventoryItemModal stacks={stacks} onClose={() => setOpen(false)} />}
        </>
    )
}
