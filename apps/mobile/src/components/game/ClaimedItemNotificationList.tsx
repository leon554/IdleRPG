import { Text, View } from "react-native";
import type { ClaimedItem } from "@idlerpg/shared";
import { GameDataUtil } from "@/util/game-data-util";
import { ItemIcon } from "./item/ItemIcon";
import { itemRefOf } from "@/util/items";
import { Card } from "../primitives/Card";

const itemName = (i: ClaimedItem) => (i.type === "equipment" ? i.equipment.name : i.resource.itemName);
const itemId = (i: ClaimedItem) => (i.type === "equipment" ? i.equipment.id : i.resource.id);

type ClaimedItemNotificationListProps = {
    items: ClaimedItem[];
    xp: number;
    overCapacity?: boolean;
    centered?: boolean;
};

export function ClaimedItemNotificationList({ items, xp, overCapacity = false, centered = false }: ClaimedItemNotificationListProps) {
    const sorted = [...items].sort((a, b) => b.rarity.tier - a.rarity.tier || itemName(a).localeCompare(itemName(b)));

    return (
        <View className="gap-1.5">
            <View className={`flex-row flex-wrap items-center gap-2 ${centered ? "justify-center" : ""}`}>
                {sorted.map((item) => (
                    <Card
                        key={`${item.type}:${itemId(item)}:${item.rarity.id}`}
                        className="flex-row items-center gap-2 p-2 min-w-fit flex-1"
                        variant="raised"
                    >
                        <ItemIcon item={itemRefOf(item)} rarity={item.rarity} size={38} />
                        <Text className="text-xs font-semibold text-textSecondary">
                            ×{GameDataUtil.formatCompactNumber(item.amount)}
                        </Text>
                    </Card>
                ))}
                <View
                    className="w-fit rounded-md bg-surfaceRaised h-14 border border-border items-center justify-center"
                >
                    <Text className="text-xs font-semibold text-textSecondary px-3 p-1 ">
                        +{GameDataUtil.formatCompactNumber(xp)} XP
                    </Text>
                </View>
            </View>
            {overCapacity && (
                <Text className={`text-xs text-warning ${centered ? "text-center" : ""}`}>Inventory full, so the task stopped. Sell items to start another.</Text>
            )}
        </View>
    );
}
