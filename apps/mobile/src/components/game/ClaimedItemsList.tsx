import { Text, View } from "react-native";
import type { ClaimedItem } from "@idlerpg/shared";
import { GameDataUtil } from "@/util/game-data-util";
import { ItemIcon } from "./item/ItemIcon";
import { itemRefOf } from "@/util/items";
import { RewardFlow } from "./RewardFlow";
import { RewardPanel } from "./RewardPanel";

const ICON_SIZE = 28;

const itemName = (i: ClaimedItem) => (i.type === "equipment" ? i.equipment.name : i.resource.itemName);
const itemId = (i: ClaimedItem) => (i.type === "equipment" ? i.equipment.id : i.resource.id);

type ClaimedItemsListProps = {
    items: ClaimedItem[];
    xp: number;
    overCapacity?: boolean;
    centered?: boolean;
    onRaised?: boolean;
};

export function ClaimedItemsList({ items, xp, overCapacity = false, centered = false, onRaised = false }: ClaimedItemsListProps) {
    const sorted = [...items].sort((a, b) => b.rarity.tier - a.rarity.tier || itemName(a).localeCompare(itemName(b)));

    return (
        <View className="gap-1.5">
            <RewardFlow centered={centered} inToast={onRaised}>
                {sorted.map((item) => (
                    <View
                        key={`${item.type}:${itemId(item)}:${item.rarity.id}`}
                        className="flex-row items-center gap-1.5 rounded-md"
                    >
                        <ItemIcon item={itemRefOf(item)} rarity={item.rarity} size={ICON_SIZE} />
                        <Text className="text-xs font-semibold text-textSecondary">
                            ×{GameDataUtil.formatCompactNumber(item.amount)}
                        </Text>
                    </View>
                ))}
                <RewardPanel height={ICON_SIZE} onRaised={onRaised}>
                    <Text className="text-xs font-semibold text-textSecondary">
                        +{GameDataUtil.formatCompactNumber(xp)} XP
                    </Text>
                </RewardPanel>
            </RewardFlow>
            {overCapacity && (
                <Text className={`text-xs text-warning ${centered ? "text-center" : ""}`}>Inventory full, so the task stopped. Sell items to start another.</Text>
            )}
        </View>
    );
}
