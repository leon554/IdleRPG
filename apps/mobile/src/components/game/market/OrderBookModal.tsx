import { Text, View } from "react-native";
import type { ActiveListing, Rarity } from "@idlerpg/shared";
import { Modal, MODAL_TOP_OFFSET } from "@/components/primitives/Modal";
import { useAuth } from "@/providers/AuthProvider";
import { GameDataUtil } from "@/util/game-data-util";
import { ItemIcon } from "../item/ItemIcon";
import { SegmentedControl } from "@/components/primitives/SegmentedControl";
import { useMemo, useState } from "react";
import { AmountInput } from "@/components/primitives/AmountInput";
import { Button } from "@/components/primitives/Button";
import ListingCard from "./ListingCard";
import { PriceHistoryPanel } from "./price-history/PriceHistoryPanel";
import { CoinIcon, Gold } from "@/components/game/Gold";
import { fillListing, marketStore } from "@/stores/market";
import { toast } from "@/components/primitives/Toast";
import { errorMessage } from "@/lib/api-service-layer/errors";
import { useStore } from "@/lib/store";
import { LoadState } from "@/components/primitives/LoadState";
import type { ItemRef } from "../item/itemImages";
import { useOrderBook } from "./useOrderBook";
import { inventoryStore, selectOwnedQuantity } from "@/stores/inventory";

export function OrderBookModal({ item, rarity, onClose }: { item: ItemRef; rarity: Rarity; onClose: () => void }) {
    const listingStatus = useStore(marketStore, m => m.status)
    const book = useOrderBook(item, rarity.id)
    const listings = book.listings ?? []
    const auth = useAuth()

    const gold = useStore(inventoryStore, (s) => s.inventory?.gold ?? 0)
    const owned = useStore(inventoryStore, selectOwnedQuantity(item, rarity.id))
    const maxTradable = (listing: ActiveListing) =>
        Math.min(listing.quantity, listing.orderType === "sell" ? Math.floor(gold / listing.unitPrice) : owned)

    const [tab, setTab] = useState<"buy" | "sell" | "stats">("buy")
    const [selectedListing, setSelectedListing] = useState<ActiveListing | null>(null)
    const [amountText, setAmountText] = useState("")
    const [amount, setAmount] = useState<number | null>(0)

    function selectListing(listing: ActiveListing) {
        setAmountText("")
        setAmount(0)
        setSelectedListing(listing)
    }

    async function actionOrder(listingId: string, amount: number){
        try {
            await fillListing(listingId, amount)
            toast.success("Success")
        } catch (error) {
            toast.error(errorMessage(error))
        }
        setSelectedListing(null)
    }

    const sellOrders = useMemo(() => listings.filter(l => l.orderType == "buy").sort((a, b) => b.unitPrice - a.unitPrice), [listings])
    const buyOrders = useMemo(() => listings.filter(l => l.orderType == "sell").sort((a, b) => a.unitPrice - b.unitPrice), [listings])

    return (
        <Modal visible onClose={onClose} topOffset={MODAL_TOP_OFFSET} className="gap-3 max-h-[65%] ">
            <SegmentedControl
                options={[{ value: "buy", label: "Buy" }, { value: "sell", label: "Sell" }, { value: "stats", label: "Info" }]}
                value={tab}
                onChange={setTab}
            />
            <View className="shrink">
                {tab != "stats" && !book.listings &&
                    <LoadState failed={book.error !== null} errorMessage={book.error ?? ""} onRetry={book.retry} />
                }
                {tab == "buy" && book.listings &&
                    <ListingCard listings={buyOrders} selectListing={selectListing}/>
                }
                {tab == "sell" && book.listings &&
                    <ListingCard listings={sellOrders} selectListing={selectListing}/>
                }
                {tab == "stats" &&
                    <PriceHistoryPanel item={item} rarityId={rarity.id} />
                }
            </View>
            {selectedListing && (
                <Modal visible onClose={() => setSelectedListing(null)} className="gap-3">
                    <View className="flex-row gap-3 justify-between items-center">
                        <View className="flex-row gap-3 flex-1">
                            <ItemIcon item={selectedListing.resource ? { type: "resource", id: selectedListing.resource.id} : { type: "equipment", id: selectedListing.equipment.id}} rarity={selectedListing.rarity} size={36}/>
                            <View className="gap-0.5 flex-1">
                                <View className="flex-row gap-2">
                                    <Text className="text-textPrimary font-medium shrink" numberOfLines={1}>
                                        {selectedListing.resource ? selectedListing.resource.itemName : selectedListing.equipment.name}
                                    </Text>
                                    <Text className="text-textMuted text-xs shrink" numberOfLines={1}>
                                        {selectedListing.userName}
                                    </Text>
                                </View>
                                <Text className="text-textMuted text-xs">
                                    x{GameDataUtil.formatCompactNumber(selectedListing.quantity)}
                                </Text>
                            </View>
                        </View>
                        <Gold prefix="Unit Price: " amount={selectedListing.unitPrice} exact className="text-textMuted" />
                    </View>
                    <AmountInput
                        label={`${selectedListing.orderType == "buy" ? "Sell" : "Buy"} Amount (max ${GameDataUtil.formatCompactNumber(maxTradable(selectedListing))})`}
                        max={maxTradable(selectedListing)}
                        value={amountText}
                        onChangeText={setAmountText}
                        onChangeNumber={setAmount}
                    />
                    <Button
                        title={selectedListing.orderType == "buy" ? 
                            `Sell ${GameDataUtil.formatCompactNumber(amount ?? 0)} for ${GameDataUtil.formatCompactNumber((amount ?? 0) * selectedListing.unitPrice)}` :
                            `Buy ${GameDataUtil.formatCompactNumber(amount ?? 0)} for ${GameDataUtil.formatCompactNumber((amount ?? 0) * selectedListing.unitPrice)}`}
                        rightIcon={<CoinIcon />}
                        size="sm"
                        fullWidth
                        disabled={!amount}
                        loading={listingStatus == "loading"}
                        onPress={() => actionOrder(selectedListing.id, amount ?? 0)}
                    />
                </Modal>
            )}
        </Modal>
    );
}

