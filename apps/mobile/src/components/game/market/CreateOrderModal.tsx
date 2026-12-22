import { memo, useCallback, useMemo, useState } from "react";
import { Text, View, type ListRenderItem } from "react-native";
import { ModalFlatList } from "@/components/primitives/ModalScroll";
import { listingFee, unitSellPrice, type MarketOrder, type OrderType, type Rarity } from "@idlerpg/shared";
import { Modal, ModalFooter } from "@/components/primitives/Modal";
import { Card } from "@/components/primitives/Card";
import { Button } from "@/components/primitives/Button";
import { TextBox } from "@/components/primitives/TextBox";
import { SegmentedControl } from "@/components/primitives/SegmentedControl";
import { SwipeableTabs, useTabPosition } from "@/components/primitives/SwipeableTabs";
import { toast } from "@/components/primitives/Toast";
import { useStore } from "@/lib/store";
import { errorMessage } from "@/lib/api-service-layer/errors";
import { createListing, marketStore } from "@/stores/market";
import { inventoryStore } from "@/stores/inventory";
import { GameDataUtil } from "@/util/game-data-util";
import { ItemIcon } from "../item/ItemIcon";
import { BUY_CHOICES, sellChoices, type OrderChoice } from "./orderChoices";
import { Gold } from "@/components/game/Gold";
import { TOAST_TEXT } from "@/components/primitives/Toast";
import { EmptyState } from "@/components/primitives/EmptyState";
import { InfoButton } from '@/components/primitives/InfoButton'

export function CreateOrderModal({ onClose }: { onClose: () => void }) {
    const [side, setSide] = useState<OrderType>("sell");
    const [choice, setChoice] = useState<OrderChoice | null>(null);

    return (
        <Modal visible onClose={onClose} title="Create order" titleAccessory={<InfoButton topic="createOrder" />} scrollable={choice !== null} maxHeightRatio={0.75} className="gap-3">
            {choice ? (
                <OrderDetailsStep side={side} choice={choice} onBack={() => setChoice(null)} onPlaced={onClose} />
            ) : (
                <PickItemStep side={side} onSideChange={setSide} onPick={setChoice} />
            )}
        </Modal>
    );
}


const ORDER_SIDES: readonly OrderType[] = ["sell", "buy"];

function PickItemStep({ side, onSideChange, onPick }: {side: OrderType; onSideChange: (side: OrderType) => void; onPick: (choice: OrderChoice) => void;}) {
    const [search, setSearch] = useState("");
    const position = useTabPosition(ORDER_SIDES, side);

    return (
        <View className="gap-2 grow shrink min-h-0">
            <SegmentedControl<OrderType>
                options={[{ value: "sell", label: "Sell" }, { value: "buy", label: "Buy" }]}
                value={side}
                onChange={onSideChange}
                position={position}
                raised
            />
            <TextBox placeholder="Search items" value={search} onChangeText={setSearch} />
            <SwipeableTabs
                values={ORDER_SIDES}
                value={side}
                onChange={onSideChange}
                position={position}
                className="grow shrink"
                renderPage={(page) => <ChoiceList side={page} search={search} onPick={onPick} />}
            />
        </View>
    );
}

function ChoiceList({ side, search, onPick }: { side: OrderType; search: string; onPick: (choice: OrderChoice) => void }) {
    const inventory = useStore(inventoryStore, (s) => s.inventory);

    const choices = useMemo(() => {
        const all = side === "sell" ? sellChoices(inventory) : BUY_CHOICES;
        const term = search.trim().toLowerCase();
        return term ? all.filter((c) => c.name.toLowerCase().includes(term)) : all;
    }, [side, inventory, search]);

    const renderChoice = useCallback<ListRenderItem<OrderChoice>>(({ item, index }) => <ChoiceTile choice={item} left={index % 2 === 0} onPick={onPick} />, [onPick]);

    if (choices.length === 0) {
        return <EmptyState title={side === "sell" && !search ? "You have nothing to sell" : "No items match your search"} />;
    }

    return (
        <ModalFlatList
            data={choices}
            keyExtractor={choiceKey}
            renderItem={renderChoice}
            numColumns={2}
            className="shrink"
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            initialNumToRender={12}
            maxToRenderPerBatch={12}
            windowSize={5}
        />
    );
}


const choiceKey = (choice: OrderChoice) => choice.key;

const ChoiceTile = memo(function ChoiceTile({ choice, left, onPick }: { choice: OrderChoice; left: boolean; onPick: (choice: OrderChoice) => void }) {
    return (
        <View className={left ? "w-1/2 pr-1 pb-2" : "w-1/2 pl-1 pb-2"}>
            <Card className="flex-row items-center gap-3 p-2 bg-surfaceRaised" onPress={() => onPick(choice)}>
                <ItemIcon item={choice.item} rarity={choice.owned !== undefined ? choice.rarities[0] : undefined} size={40} />
                <View className="flex-1 gap-1">
                    <Text className="text-textSecondary text-xs font-medium" numberOfLines={2}>{choice.name}</Text>
                    {choice.owned !== undefined && (
                        <Text className="text-textMuted text-[10px] font-semibold leading-none">×{GameDataUtil.formatCompactNumber(choice.owned)}</Text>
                    )}
                </View>
            </Card>
        </View>
    );
});


const RARITY_COLUMNS = 3;

function rarityRows(rarities: Rarity[]): Rarity[][] {
    const rows: Rarity[][] = [];
    for (let i = 0; i < rarities.length; i += RARITY_COLUMNS) rows.push(rarities.slice(i, i + RARITY_COLUMNS));
    return rows;
}

function OrderDetailsStep({ side, choice, onBack, onPlaced }: { side: OrderType; choice: OrderChoice; onBack: () => void; onPlaced: () => void;}) {
    const summaries = useStore(marketStore, (s) => s.summaries);
    const creating = useStore(marketStore, (s) => s.creating);
    const playerGold = useStore(inventoryStore, (s) => s.inventory?.gold ?? 0);

    const [rarity, setRarity] = useState<Rarity>(choice.rarities[0]);

    const suggestedPrice = (r: Rarity) => {
        const summary = summaries.find((s) => s.item.type === choice.item.type && s.item.id === choice.item.id && s.rarity.id === r.id);
        const opposite = side === "buy" ? summary?.sell : summary?.buy;
        return opposite?.bestPrice ?? unitSellPrice(choice.vendorPrice, r.tier);
    };

    const [quantityText, setQuantityText] = useState("1");
    const [quantity, setQuantity] = useState<number | null>(1);
    const [priceText, setPriceText] = useState(String(suggestedPrice(rarity)));
    const [price, setPrice] = useState<number | null>(suggestedPrice(rarity));
    const [targetText, setTargetText] = useState("");
    const targetUsername = targetText.trim() || null;

    const pickRarity = (r: Rarity) => {
        setRarity(r);
        const p = suggestedPrice(r);
        setPrice(p);
        setPriceText(String(p));
    };

    const fee = quantity && price ? listingFee(price, quantity) : 0;
    const payNow = side === "buy" && quantity && price ? quantity * price + fee : fee;
    const problem =
        !quantity || !price ? "Enter a quantity and price."
        : side === "sell" && quantity > (choice.owned ?? 0) ? `You only have ${(choice.owned ?? 0).toLocaleString()}.`
        : payNow > playerGold ? <Gold prefix="Not enough gold. You have " amount={playerGold} suffix="." className="text-danger text-xs" />
        : null;

    const place = async () => {
        if (problem || !quantity || !price) return;
        const order: MarketOrder = {
            orderType: side,
            resourceId: choice.item.type === "resource" ? choice.item.id : null,
            equipmentId: choice.item.type === "equipment" ? choice.item.id : null,
            rarityId: rarity.id,
            quantity,
            unitPrice: price,
            targetUsername,
        };
        try {
            const { filled, listed } = await createListing(order);
            const itemLabel = `${rarity.name} ${choice.name}`;
            if (targetUsername) {
                toast.success(<Gold prefix={`Private offer sent to ${targetUsername}: ${listed.toLocaleString()} ${itemLabel} at `} amount={price} suffix=" each" className={TOAST_TEXT} />);
                onPlaced();
                return;
            }
            const traded = `${side === "buy" ? "Bought" : "Sold"} ${filled.toLocaleString()} ${itemLabel} instantly`;
            if (listed === 0) toast.success(traded);
            else if (filled === 0) toast.success(<Gold prefix={`${side === "buy" ? "Buy" : "Sell"} order placed: ${listed.toLocaleString()} ${itemLabel} at `} amount={price} suffix=" each" className={TOAST_TEXT} />);
            else toast.success(<Gold prefix={`${traded}, listed ${listed.toLocaleString()} more at `} amount={price} suffix=" each" className={TOAST_TEXT} />);
            onPlaced();
        } catch (error) {
            toast.error(errorMessage(error));
        }
    };

    return (
        <>
            <View className="flex-row items-center gap-2">
                <ItemIcon item={choice.item} rarity={rarity} size={44} />
                <View className="flex-1">
                    <Text className="text-textPrimary text-lg font-semibold" numberOfLines={1}>{choice.name}</Text>
                    <Text className="text-xs" style={{ color: rarity.color }}>
                        {side === "buy" ? "Buy order" : "Sell order"} · {rarity.name}{side === "sell" ? ` · You have ${choice.owned}` :``}
                    </Text>
                </View>
            </View>

            {choice.rarities.length > 1 && (
                <View className="gap-2">
                    {rarityRows(choice.rarities).map((row) => (
                        <View key={row[0].id} className="flex-row gap-2">
                            {row.map((r) => (
                                <View key={r.id} className="flex-1">
                                    <Card
                                        className="flex-row items-center gap-1.5 px-2.5 py-3 bg-surfaceRaised"
                                        style={r.id === rarity.id ? { borderColor: r.color } : undefined}
                                        onPress={() => pickRarity(r)}
                                    >
                                        <View className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: r.color }} />
                                        <Text className="text-textSecondary text-xs">{r.name}</Text>
                                    </Card>
                                </View>
                            ))}
                            {row.length < RARITY_COLUMNS && <View className="flex-1" />}
                        </View>
                    ))}
                </View>
            )}

            <View className="flex-row gap-2">
                <View className="flex-1">
                    <TextBox
                        label="Quantity"
                        numeric
                        min={1}
                        max={side === "sell" ? Math.max(1, choice.owned ?? 0) : Number.MAX_SAFE_INTEGER}
                        value={quantityText}
                        onChangeText={setQuantityText}
                        onChangeNumber={setQuantity}
                    />
                </View>
                <View className="flex-1">
                    <TextBox
                        label="Price each"
                        numeric
                        min={1}
                        max={Number.MAX_SAFE_INTEGER}
                        value={priceText}
                        onChangeText={setPriceText}
                        onChangeNumber={setPrice}
                    />
                </View>
            </View>

            <TextBox
                label="Offer to player (optional)"
                placeholder="Username"
                value={targetText}
                onChangeText={setTargetText}
                autoCapitalize="none"
                autoCorrect={false}
                maxLength={50}
                helperText={targetUsername ? "Only this player can fill it. It won't fill instantly." : undefined}
            />

            <ModalFooter>
                <View className="flex-row gap-2">
                    <Button title="Back" variant="secondary" size="md" className="flex-1" onPress={onBack} />
                    <Button
                        title={targetUsername ? "Send private offer" : side === "buy" ? "Place buy order" : "Place sell order"}
                        size="md"
                        className="flex-1"
                        loading={creating}
                        disabled={!!problem || creating}
                        onPress={place}
                    />
                </View>
            </ModalFooter>

            <View className="flex-row justify-between">
                <Gold prefix="Listing fee " amount={fee} />
                {side === "buy"
                    ? <Gold prefix="You pay " amount={payNow} suffix=" now" />
                    : <Gold prefix="You receive " amount={(quantity ?? 0) * (price ?? 0)} suffix=" when it sells" />}
            </View>
            {typeof problem === "string" ? <Text className="text-danger text-xs">{problem}</Text> : problem}
        </>
    );
}
