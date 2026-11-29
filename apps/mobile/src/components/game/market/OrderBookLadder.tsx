import { ScrollView, Text, View } from "react-native";
import type { ActiveListing } from "@idlerpg/shared";
import { GameDataUtil } from "@/util/game-data-util";
import { colors } from "@/theme";

type Row = { listing: ActiveListing; cumulative: number };

function withDepth(orders: ActiveListing[], best: "lowest" | "highest"): Row[] {
    const sorted = [...orders].sort((a, b) =>
        (best === "lowest" ? a.unitPrice - b.unitPrice : b.unitPrice - a.unitPrice)
        || a.listedAt.getTime() - b.listedAt.getTime());
    let running = 0;
    return sorted.map((listing) => ({ listing, cumulative: (running += listing.quantity) }));
}

export function splitBook(listings: ActiveListing[]) {
    const sells = withDepth(listings.filter((l) => l.orderType === "sell"), "lowest");
    const buys = withDepth(listings.filter((l) => l.orderType === "buy"), "highest");
    return { sells, buys };
}

type Props = { listings: ActiveListing[]; currentUserId: string | undefined };

export function OrderBookLadder({ listings, currentUserId }: Props) {
    const { sells, buys } = splitBook(listings);
    const maxDepth = Math.max(1, sells.at(-1)?.cumulative ?? 0, buys.at(-1)?.cumulative ?? 0);
    const bestSell = sells[0]?.listing.unitPrice;
    const bestBuy = buys[0]?.listing.unitPrice;

    return (
        <View className="gap-1">
            <View className="flex-row px-2">
                <Text className="text-textMuted text-xs w-20">Price</Text>
                <Text className="text-textMuted text-xs flex-1">Quantity</Text>
                <Text className="text-textMuted text-xs">By</Text>
            </View>

            <ScrollView className="max-h-72" contentContainerClassName="gap-0.5" showsVerticalScrollIndicator={false}>
                {sells.length === 0 ? (
                    <Text className="text-textMuted text-xs text-center py-2">No sell orders</Text>
                ) : (
                    [...sells].reverse().map((row) => (
                        <LadderRow key={row.listing.id} row={row} side="sell" maxDepth={maxDepth} currentUserId={currentUserId} />
                    ))
                )}

                <View className="flex-row items-center gap-2 py-1.5">
                    <View className="flex-1 h-px bg-border" />
                    <Text className="text-textSecondary text-xs">
                        {bestSell !== undefined && bestBuy !== undefined
                            ? `Spread ${GameDataUtil.formatCompactNumber(bestSell - bestBuy)}g`
                            : "No spread"}
                    </Text>
                    <View className="flex-1 h-px bg-border" />
                </View>

                {buys.length === 0 ? (
                    <Text className="text-textMuted text-xs text-center py-2">No buy orders</Text>
                ) : (
                    buys.map((row) => (
                        <LadderRow key={row.listing.id} row={row} side="buy" maxDepth={maxDepth} currentUserId={currentUserId} />
                    ))
                )}
            </ScrollView>
        </View>
    );
}

function LadderRow({ row, side, maxDepth, currentUserId }: {
    row: Row; side: "sell" | "buy"; maxDepth: number; currentUserId: string | undefined;
}) {
    const { listing, cumulative } = row;
    const color = side === "sell" ? colors.danger : colors.success;
    const mine = listing.userId === currentUserId;

    return (
        <View className="flex-row items-center px-2 py-1.5 rounded overflow-hidden">
    
            <View
                className="absolute left-0 top-0 bottom-0"
                style={{ width: `${(cumulative / maxDepth) * 100}%`, backgroundColor: color, opacity: 0.15 }}
            />
            <Text className="text-xs font-semibold w-20" style={{ color }}>
                {GameDataUtil.formatCompactNumber(listing.unitPrice)}g
            </Text>
            <Text className="text-textPrimary text-xs flex-1">{listing.quantity.toLocaleString()}</Text>
            {mine ? (
                <Text className="text-xs font-semibold text-primary">You</Text>
            ) : (
                <Text className="text-textMuted text-xs" numberOfLines={1}>{listing.userName}</Text>
            )}
        </View>
    );
}
