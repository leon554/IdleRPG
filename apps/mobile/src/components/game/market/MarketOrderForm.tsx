import { useState } from "react";
import { Text, View } from "react-native";
import type { ActiveListing, Rarity } from "@idlerpg/shared";
import { Button } from "@/components/primitives/Button";
import { TextBox } from "@/components/primitives/TextBox";
import { useStore } from "@/lib/store";
import { inventoryStore } from "@/stores/inventory";
import { GameDataUtil } from "@/util/game-data-util";
import { colors } from "@/theme";
import type { ItemRef } from "../item/itemImages";

const gold = (n: number) => `${GameDataUtil.formatCompactNumber(n)}g`;

type Quote = { total: number; average: number; best: number; worst: number };

function quoteFill(orders: ActiveListing[], quantity: number): Quote | null {
    if (quantity <= 0) return null;
    let remaining = quantity;
    let total = 0;
    let worst = 0;
    for (const order of orders) {
        const take = Math.min(remaining, order.quantity);
        total += take * order.unitPrice;
        worst = order.unitPrice;
        remaining -= take;
        if (remaining === 0) return { total, average: total / quantity, best: orders[0].unitPrice, worst };
    }
    return null;
}

const sumQuantity = (orders: ActiveListing[]) => orders.reduce((sum, o) => sum + o.quantity, 0);

type Props = {
    listings: ActiveListing[];     
    currentUserId: string | undefined;
    item: ItemRef;
    itemName: string;
    rarity: Rarity;
};

export function MarketOrderForm({ listings, currentUserId, item, itemName, rarity }: Props) {
    const playerGold = useStore(inventoryStore, (s) => s.inventory?.gold ?? 0);
    const owned = useStore(inventoryStore, (s) => {
        const stacks = item.type === "resource" ? s.inventory?.resources : s.inventory?.equipment;
        return stacks?.find((st) => (st.type === "resource" ? st.resource.id : st.equipment.id) === item.id && st.rarity.id === rarity.id)?.quantity ?? 0;
    });

  
    const others = listings.filter((l) => l.userId !== currentUserId);
    const sells = others.filter((l) => l.orderType === "sell").sort((a, b) => a.unitPrice - b.unitPrice || a.listedAt.getTime() - b.listedAt.getTime());
    const buys = others.filter((l) => l.orderType === "buy").sort((a, b) => b.unitPrice - a.unitPrice || a.listedAt.getTime() - b.listedAt.getTime());
    const availableToBuy = sumQuantity(sells);
    const availableToSell = sumQuantity(buys);

    const [quantityText, setQuantityText] = useState("1");
    const [quantity, setQuantity] = useState<number | null>(1);
    const qty = quantity ?? 0;

    const buyQuote = quoteFill(sells, qty);
    const sellQuote = quoteFill(buys, qty);

    const buyProblem =
        availableToBuy === 0 ? "No one is selling"
        : qty > availableToBuy ? `Only ${availableToBuy.toLocaleString()} for sale`
        : buyQuote && buyQuote.total > playerGold ? `Not enough gold (you have ${gold(playerGold)})`
        : null;
    const sellProblem =
        availableToSell === 0 ? "No one is buying"
        : qty > availableToSell ? `Only ${availableToSell.toLocaleString()} wanted`
        : qty > owned ? `You have ${owned.toLocaleString()} ${rarity.name} ${itemName}`
        : null;

    return (
        <View className="gap-2">
            <Text className="text-textSecondary text-sm">Market order</Text>
            <TextBox
                label="Quantity"
                helperText={`Available: ${availableToBuy.toLocaleString()} to buy · ${availableToSell.toLocaleString()} to sell`}
                numeric
                min={1}
                max={Math.max(1, availableToBuy, availableToSell)}
                value={quantityText}
                onChangeText={setQuantityText}
                onChangeNumber={setQuantity}
            />

            <View className="flex-row gap-2">
                <SidePanel side="buy" quote={buyQuote} problem={buyProblem} />
                <SidePanel side="sell" quote={sellQuote} problem={sellProblem} />
            </View>

            <Text className="text-textMuted text-xs text-center">Market orders are coming soon</Text>
        </View>
    );
}

function SidePanel({ side, quote, problem }: { side: "buy" | "sell"; quote: Quote | null; problem: string | null }) {
    const color = side === "buy" ? colors.success : colors.danger;
    const verb = side === "buy" ? "Buy" : "Sell";
    const range = quote ? (quote.best === quote.worst ? gold(quote.best) : `${gold(quote.best)} to ${gold(quote.worst)}`) : "None";

    return (
        <View className="flex-1 gap-1.5 rounded-md border border-border p-2.5">
            <Text className="text-textMuted text-xs">{side === "buy" ? "You pay" : "You receive"}</Text>
            <Text className="text-lg font-semibold" style={{ color }}>{quote ? gold(quote.total) : "None"}</Text>
            <Text className="text-textMuted text-xs">Avg {quote ? gold(Math.round(quote.average * 100) / 100) : "None"} each</Text>
            <Text className="text-textMuted text-xs">Prices {range}</Text>
            {problem && <Text className="text-danger text-xs">{problem}</Text>}
            <Button
                title={quote ? `${verb} for ${gold(quote.total)}` : verb}
                size="sm"
                variant={side === "buy" ? "primary" : "secondary"}
                fullWidth
                disabled
            />
        </View>
    );
}
