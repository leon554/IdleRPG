import { Text, View } from "react-native";
import type { ActiveListing } from "@idlerpg/shared";
import { unitSellPrice } from "@idlerpg/shared/src/gameData";
import { Modal } from "@/components/primitives/Modal";
import { useAuth } from "@/providers/AuthProvider";
import { GameDataUtil } from "@/util/game-data-util";
import { colors } from "@/theme";
import { ItemIcon } from "../item/ItemIcon";
import type { ItemRef } from "../item/itemImages";
import { OrderBookLadder, splitBook } from "./OrderBookLadder";
import { MarketOrderForm } from "./MarketOrderForm";

const gold = (n: number) => `${GameDataUtil.formatCompactNumber(n)}g`;


export function OrderBookModal({ listings, onClose }: { listings: ActiveListing[]; onClose: () => void }) {
    const { user } = useAuth();
    const first = listings[0];
    const item: ItemRef = first.type === "resource"
        ? { type: "resource", id: first.resource.id }
        : { type: "equipment", id: first.equipment.id };
    const itemName = first.type === "resource" ? first.resource.itemName : first.equipment.name;
    const vendorPrice = unitSellPrice(first.type === "resource" ? first.resource.vendorPrice : first.equipment.vendorPrice, first.rarity.tier);

    const { sells, buys } = splitBook(listings);
    const bestSell = sells[0]?.listing.unitPrice;
    const bestBuy = buys[0]?.listing.unitPrice;
    const totalSell = sells.at(-1)?.cumulative ?? 0;
    const totalBuy = buys.at(-1)?.cumulative ?? 0;

    return (
        <Modal visible onClose={onClose} className="gap-3">
            <View className="flex-row items-center gap-3">
                <ItemIcon item={item} rarity={first.rarity} size={44} />
                <View className="flex-1">
                    <Text className="text-textPrimary text-lg font-semibold" numberOfLines={1}>{itemName}</Text>
                    <Text className="text-xs" style={{ color: first.rarity.color }}>{first.rarity.name}</Text>
                </View>
            </View>

            <View className="flex-row flex-wrap gap-y-2 rounded-md border border-border p-3">
                <Stat label="Best sell" value={bestSell !== undefined ? gold(bestSell) : "None"} color={colors.danger} />
                <Stat label="Best buy" value={bestBuy !== undefined ? gold(bestBuy) : "None"} color={colors.success} />
                <Stat
                    label="Spread"
                    value={bestSell !== undefined && bestBuy !== undefined ? gold(bestSell - bestBuy) : "None"}
                />
                <Stat label="Vendor price" value={gold(vendorPrice)} />
                <Stat label="For sale" value={totalSell.toLocaleString()} />
                <Stat label="Wanted" value={totalBuy.toLocaleString()} />
            </View>

            <OrderBookLadder listings={listings} currentUserId={user?.id} />

            <MarketOrderForm
                listings={listings}
                currentUserId={user?.id}
                item={item}
                itemName={itemName}
                rarity={first.rarity}
            />
        </Modal>
    );
}

// One summary figure; three per row
function Stat({ label, value, color }: { label: string; value: string; color?: string }) {
    return (
        <View className="w-1/3">
            <Text className="text-textMuted text-xs">{label}</Text>
            <Text className="text-textPrimary text-sm font-semibold" style={color ? { color } : undefined}>{value}</Text>
        </View>
    );
}
