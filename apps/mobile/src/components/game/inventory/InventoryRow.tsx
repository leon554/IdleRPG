import { Card } from "@/components/primitives/Card";
import { GameDataUtil } from "@/util/game-data-util";
import { ItemStack } from "@idlerpg/shared";
import { useState } from "react";
import { View, Text } from "react-native";
import { InventoryItemModal } from "./InventoryItemModal";
import { ItemIcon } from "../item/ItemIcon";
import { itemNameOf, itemRefOf } from "@/util/items";


function RarityBar({ stacks }: { stacks: ItemStack[] }) {
    const sorted = [...stacks].sort((a, b) => a.rarity.tier - b.rarity.tier)

    return (
        <View className="flex-row h-1.5 gap-px rounded-full overflow-hidden">
            {sorted.map((s) => (
                <View
                    key={s.rarity.id}
                    style={{ flexGrow: s.quantity, flexBasis: 0, minWidth: 4, backgroundColor: s.rarity.color, opacity: 0.6 }}
                />
            ))}
        </View>
    )
}
export function InventoryRow({ stacks, isLast }: { stacks: ItemStack[]; isLast: boolean }) {
    const [open, setOpen] = useState(false)
    const total = stacks.reduce((sum, s) => sum + s.quantity, 0)
    const rarest = stacks.reduce((best, s) => (s.rarity.tier > best.rarity.tier ? s : best))

    return (
        <>
            <Card variant="none" className={`gap-2 px-4 py-3 ${isLast ? '' : 'border-b border-border'}`}
                onPress={() => setOpen(true)}
            >
                <View className="flex-row items-center gap-2">
                    <ItemIcon item={itemRefOf(stacks[0])} rarity={rarest.rarity} size={36} />
                    <View className="flex-1 gap-1.5">
                        <View className="flex-row items-center justify-between gap-3">
                            <View className="gap-1">
                                <Text className="text-textPrimary text-md font-medium flex-1" numberOfLines={1}>
                                    {itemNameOf(stacks[0])}
                                </Text>
                                <Text className="text-textSecondary text-xs">
                                    ×{GameDataUtil.formatCompactNumber(total)}
                                </Text>
                            </View>
                            <View className="w-[25%] items-end gap-1.5">
                                <View className="w-full">
                                    <RarityBar stacks={stacks} />
                                </View>
                            </View>
                        </View>
                    </View>
                </View>
            </Card>
            {open && <InventoryItemModal stacks={stacks} onClose={() => setOpen(false)} />}
        </>
    )
}
