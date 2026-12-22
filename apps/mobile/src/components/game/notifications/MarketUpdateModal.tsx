import { Text, View } from "react-native";
import { ModalScrollView } from "@/components/primitives/ModalScroll";
import { EQUIPMENT, RARITIES, RESOURCES, type MarketNotificationItem, type Notification } from "@idlerpg/shared";
import { Modal, ModalFooter } from "@/components/primitives/Modal";
import { Button } from "@/components/primitives/Button";
import { GameDataUtil } from "@/util/game-data-util";
import { ItemIcon } from "../item/ItemIcon";
import { Gold } from "../Gold";
import { useMountHaptic } from "@/lib/haptics";

export type MarketNotification = Extract<Notification, { type: "market_order_filled" | "market_order_expired" | "market_private_offer" }>;

export const isMarketNotification = (n: Notification): n is MarketNotification =>
    n.type === "market_order_filled" || n.type === "market_order_expired" || n.type === "market_private_offer";

const itemLabel = ({ type, id, rarityId }: MarketNotificationItem) => {
    const name = type === "resource"
        ? (Object.hasOwn(RESOURCES, id) ? RESOURCES[id as keyof typeof RESOURCES].itemName : "Unknown item")
        : (Object.hasOwn(EQUIPMENT, id) ? EQUIPMENT[id as keyof typeof EQUIPMENT].name : "Unknown item");
    const rarity = Object.hasOwn(RARITIES, rarityId) ? RARITIES[rarityId as keyof typeof RARITIES] : null;
    return { name: rarity ? `${rarity.name} ${name}` : name, rarity };
};

const count = (n: number) => GameDataUtil.formatCompactNumber(n);

function describe(n: MarketNotification) {
    const p = n.payload;
    if (n.type === "market_private_offer") {
        return {
            verb: `${n.payload.fromUserName} ${p.orderType === "sell" ? "offers" : "wants"}`,
            amount: n.payload.quantity,
            detail: `${count(n.payload.unitPrice)} gold each · see My orders`,
            gold: null,
            goldPrefix: "",
        };
    }
    if (n.type === "market_order_filled") {
        const remaining = n.payload.remainingQuantity;
        const status = remaining > 0 ? `${count(remaining)} still listed` : "Listing complete";
        return p.orderType === "sell"
            ? { verb: "Sold", amount: n.payload.quantity, detail: status, gold: n.payload.total, goldPrefix: "+" }
            : { verb: "Bought", amount: n.payload.quantity, detail: `Added to your inventory · ${status.toLowerCase()}`, gold: n.payload.total, goldPrefix: "" };
    }
    const unfilled = n.payload.unfilledQuantity;
    const of = `${count(unfilled)} of ${count(n.payload.originalQuantity)}`;
    return p.orderType === "sell"
        ? { verb: "Expired", amount: unfilled, detail: `${of} unsold, returned to your inventory`, gold: null, goldPrefix: "" }
        : { verb: "Expired", amount: unfilled, detail: `${of} not bought, gold returned`, gold: n.payload.goldReturned, goldPrefix: "+" };
}

function MarketUpdateRow({ notification }: { notification: MarketNotification }) {
    const { name, rarity } = itemLabel(notification.payload.item);
    const { verb, amount, detail, gold, goldPrefix } = describe(notification);

    return (
        <View className="flex-row items-center gap-3 py-2">
            <ItemIcon item={notification.payload.item} rarity={rarity ?? undefined} size={32} />
            <View className="flex-1 gap-0.5">
                <Text className="text-sm text-textPrimary" numberOfLines={1}>
                    {verb} {count(amount)} × {name}
                </Text>
                <Text className="text-xs text-textMuted">{detail}</Text>
            </View>
            {gold !== null && gold > 0 && <Gold prefix={goldPrefix} amount={gold} className="text-textSecondary text-xs" />}
        </View>
    );
}

export function MarketUpdateModal({ notifications, onClose }: { notifications: MarketNotification[]; onClose: () => void }) {
    const earned = notifications.reduce((sum, n) =>
        n.type === "market_order_filled" && n.payload.orderType === "sell" ? sum + n.payload.total : sum, 0);
    useMountHaptic(notifications.some((n) => n.type === "market_order_filled") ? "success" : null);

    return (
        <Modal visible onClose={onClose} title="Market update" scrollable={false} className="gap-3">
            {earned > 0 && (
                <View className="flex-row items-center gap-1">
                    <Text className="text-textSecondary text-sm">You earned</Text>
                    <Gold amount={earned} exact className="text-textPrimary text-sm" />
                    <Text className="text-textSecondary text-sm">from sales.</Text>
                </View>
            )}
            <ModalScrollView className="max-h-[320px]" showsVerticalScrollIndicator={false}>
                {notifications.map((n) => <MarketUpdateRow key={n.id} notification={n} />)}
            </ModalScrollView>
            <ModalFooter>
                <Button title="Got it" fullWidth onPress={onClose} />
            </ModalFooter>
        </Modal>
    );
}
