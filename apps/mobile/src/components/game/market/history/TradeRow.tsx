import { memo } from "react";
import { Text, View } from "react-native";
import type { OrderType, PlayerTrade } from "@idlerpg/shared";
import { Gold } from "@/components/game/Gold";
import { GameDataUtil } from "@/util/game-data-util";
import { ItemIcon } from "../../item/ItemIcon";
import { Pill } from "../Pill";

const SIDE_LABELS: Record<OrderType, { action: string; preposition: string }> = {
    buy: { action: "Bought", preposition: "From" },
    sell: { action: "Sold", preposition: "To" },
};

export const TradeRow = memo(function TradeRow({ trade }: { trade: PlayerTrade }) {
    const { action, preposition } = SIDE_LABELS[trade.side];

    return (
        <View className="p-3 flex-row gap-3 items-center">
            <ItemIcon item={trade.item} rarity={trade.rarity} size={36} />
            <View className="flex-1 gap-1">
                <View className="flex-row gap-2 items-center">
                    <Text className="text-textPrimary font-medium shrink" numberOfLines={1}>{trade.item.name}</Text>
                    <Pill label={action} />
                    {trade.wasPrivate && <Pill label="Private" />}
                </View>
                <Text className="text-[10px] text-textMuted" numberOfLines={1}>
                    {`${preposition} ${trade.otherPlayerName ?? "Deleted player"} · ${GameDataUtil.formatDateTime(trade.tradedAt)}`}
                </Text>
            </View>
            <View className="items-end gap-1">
                <Gold amount={trade.unitPrice * trade.quantity} className="text-sm text-textSecondary" />
                <Gold
                    prefix={`×${GameDataUtil.formatCompactNumber(trade.quantity)} · Each `}
                    amount={trade.unitPrice}
                    className="text-[10px] text-textMuted"
                />
            </View>
        </View>
    );
});
