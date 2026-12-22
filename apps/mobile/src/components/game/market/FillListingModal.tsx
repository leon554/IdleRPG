import { useState } from "react";
import { Text, View } from "react-native";
import type { ActiveListing } from "@idlerpg/shared";
import { Modal, ModalFooter } from "@/components/primitives/Modal";
import { AmountInput } from "@/components/primitives/AmountInput";
import { Button } from "@/components/primitives/Button";
import { CoinIcon, Gold } from "@/components/game/Gold";
import { toast } from "@/components/primitives/Toast";
import { errorMessage } from "@/lib/api-service-layer/errors";
import { useStore } from "@/lib/store";
import { fillListing, marketStore } from "@/stores/market";
import { inventoryStore, selectOwnedQuantity } from "@/stores/inventory";
import { GameDataUtil } from "@/util/game-data-util";
import { itemNameOf, itemRefOf } from "@/util/items";
import { ItemIcon } from "../item/ItemIcon";
import { Pill } from "./Pill";

export function FillListingModal({ listing, onClose }: { listing: ActiveListing; onClose: () => void }) {
    const listingStatus = useStore(marketStore, (m) => m.status);
    const gold = useStore(inventoryStore, (s) => s.inventory?.gold ?? 0);
    const owned = useStore(inventoryStore, selectOwnedQuantity(itemRefOf(listing), listing.rarity.id));
    const [amountText, setAmountText] = useState("");
    const [amount, setAmount] = useState<number | null>(0);

    const isBuyOrder = listing.orderType == "buy";
    const maxTradable = Math.min(listing.quantity, isBuyOrder ? owned : Math.floor(gold / listing.unitPrice));
    const count = GameDataUtil.formatCompactNumber;

    async function actionOrder(units: number) {
        try {
            await fillListing(listing.id, units);
            toast.success(`${isBuyOrder ? "Sold" : "Bought"} ${units.toLocaleString()} ${listing.rarity.name} ${itemNameOf(listing)}`);
        } catch (error) {
            toast.error(errorMessage(error));
        }
        onClose();
    }

    return (
        <Modal visible onClose={onClose} title={isBuyOrder ? "Sell to order" : "Buy from order"} className="gap-3">
            <View className="flex-row gap-3 justify-between items-center">
                <View className="flex-row gap-3 flex-1">
                    <ItemIcon item={itemRefOf(listing)} rarity={listing.rarity} size={36} />
                    <View className="gap-0.5 flex-1">
                        <View className="flex-row gap-2 items-center">
                            <Text className="text-textPrimary font-medium shrink" numberOfLines={1}>
                                {itemNameOf(listing)}
                            </Text>
                            <Text className="text-textMuted text-xs shrink" numberOfLines={1}>
                                {listing.userName}
                            </Text>
                        </View>
                        <View className="flex-row gap-2 items-center">
                            {listing.targetUserId && <Pill label="Private" />}
                            <Text className="text-textMuted text-xs">×{count(listing.quantity)}</Text>
                        </View>
                    </View>
                </View>
                <Gold prefix="Each " amount={listing.unitPrice} exact className="text-textSecondary text-sm" />
            </View>
            <AmountInput
                label={`${isBuyOrder ? "Sell" : "Buy"} amount (max ${count(maxTradable)})`}
                max={maxTradable}
                value={amountText}
                onChangeText={setAmountText}
                onChangeNumber={setAmount}
            />
            <ModalFooter>
                <Button
                    title={`${isBuyOrder ? "Sell" : "Buy"} ${count(amount ?? 0)} for ${count((amount ?? 0) * listing.unitPrice)}`}
                    rightIcon={<CoinIcon />}
                    size="md"
                    fullWidth
                    disabled={!amount}
                    loading={listingStatus == "loading"}
                    onPress={() => actionOrder(amount ?? 0)}
                />
            </ModalFooter>
        </Modal>
    );
}
