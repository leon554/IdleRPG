import { Text, View } from "react-native";
import type { ClaimedItem } from "@idlerpg/shared";
import { GameDataUtil } from "@/util/game-data-util";
import { ItemIcon } from "./item/ItemIcon";
import { itemRefOf } from "@/util/items";

const itemName = (i: ClaimedItem) => (i.type === "equipment" ? i.equipment.name : i.resource.itemName);
const itemId = (i: ClaimedItem) => (i.type === "equipment" ? i.equipment.id : i.resource.id);

type ClaimedItemsListProps = {
    items: ClaimedItem[];
    xp: number;
    overCapacity?: boolean;
    centered?: boolean;
};

export function ClaimedItemsList({ items, xp, overCapacity = false, centered = false }: ClaimedItemsListProps) {
    const sorted = [...items].sort((a, b) => b.rarity.tier - a.rarity.tier || itemName(a).localeCompare(itemName(b)));

    return (
        <View className="gap-1.5">
            <View className={`flex-row flex-wrap items-center gap-2 ${centered ? "justify-center" : ""}`}>
                {sorted.map((item) => (
                    <View
                        key={`${item.type}:${itemId(item)}:${item.rarity.id}`}
                        className="flex-row items-center gap-1.5 rounded-md"
                    >
                        <ItemIcon item={itemRefOf(item)} rarity={item.rarity} size={24} />
                        <Text className="text-xs font-semibold text-textSecondary">
                            x{GameDataUtil.formatCompactNumber(item.amount)}
                        </Text>
                    </View>
                ))}
                <View
                    className="w-fit rounded-md"
                >
                    <Text className="text-xs font-semibold text-textSecondary border border-border rounded-md p-1 ">
                        {GameDataUtil.formatCompactNumber(xp)} xp
                    </Text>
                </View>
            </View>
            {overCapacity && (
                <Text className={`text-xs text-warning ${centered ? "text-center" : ""}`}>Inventory over capacity: task stopped. Sell items to start another.</Text>
            )}
        </View>
    );
}
