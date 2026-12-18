import { Text, View } from "react-native";
import type { ActiveListing, Rarity } from "@idlerpg/shared";
import { Modal, ModalFooter } from "@/components/primitives/Modal";
import { GameDataUtil } from "@/util/game-data-util";
import { ItemIcon } from "../item/ItemIcon";
import { SegmentedControl } from "@/components/primitives/SegmentedControl";
import { SwipeableTabs, useTabPosition } from "@/components/primitives/SwipeableTabs";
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
import type { ItemRef } from "@/util/items";
import { useOrderBook } from "./useOrderBook";
import { inventoryStore, selectOwnedQuantity } from "@/stores/inventory";
import { itemNameOf, itemRefOf } from "@/util/items"

type OrderBookTab = "buy" | "sell" | "stats";
const ORDER_BOOK_TABS: readonly OrderBookTab[] = ["buy", "sell", "stats"];

export function OrderBookModal({ item, rarity, onClose }: { item: ItemRef & { name?: string }; rarity: Rarity; onClose: () => void }) {
    const listingStatus = useStore(marketStore, m => m.status)
    const book = useOrderBook(item, rarity.id)
    const listings = book.listings ?? []

    const gold = useStore(inventoryStore, (s) => s.inventory?.gold ?? 0)
    const owned = useStore(inventoryStore, selectOwnedQuantity(item, rarity.id))
    const maxTradable = (listing: ActiveListing) =>
        Math.min(listing.quantity, listing.orderType === "sell" ? Math.floor(gold / listing.unitPrice) : owned)

    const [tab, setTab] = useState<OrderBookTab>("buy")
    const position = useTabPosition(ORDER_BOOK_TABS, tab)
    const [selectedListing, setSelectedListing] = useState<ActiveListing | null>(null)
    const [amountText, setAmountText] = useState("")
    const [amount, setAmount] = useState<number | null>(0)

    function selectListing(listing: ActiveListing) {
        setAmountText("")
        setAmount(0)
        setSelectedListing(listing)
    }

    async function actionOrder(listing: ActiveListing, amount: number){
        try {
            await fillListing(listing.id, amount)
            toast.success(`${listing.orderType == "buy" ? "Sold" : "Bought"} ${amount.toLocaleString()} ${listing.rarity.name} ${itemNameOf(listing)}`)
        } catch (error) {
            toast.error(errorMessage(error))
        }
        setSelectedListing(null)
    }

    const sellOrders = useMemo(() => listings.filter(l => l.orderType == "buy").sort((a, b) => b.unitPrice - a.unitPrice), [listings])
    const buyOrders = useMemo(() => listings.filter(l => l.orderType == "sell").sort((a, b) => a.unitPrice - b.unitPrice), [listings])

    return (
        <Modal visible onClose={onClose} title={`${rarity.name} ${item.name ?? ''}`.trim()} scrollable={false} maxHeightRatio={0.65} className="gap-2">
            <SegmentedControl
                options={[{ value: "buy", label: "Buy" }, { value: "sell", label: "Sell" }, { value: "stats", label: "Info" }]}
                value={tab}
                onChange={setTab}
                position={position}
            />
            <SwipeableTabs
                values={ORDER_BOOK_TABS}
                value={tab}
                onChange={setTab}
                position={position}
                className="grow shrink"
                renderPage={(page) => (
                    <View className="shrink">
                        {page != "stats" && !book.listings &&
                            <LoadState failed={book.error !== null} errorMessage={book.error ?? ""} onRetry={book.retry} />
                        }
                        {page == "buy" && book.listings &&
                            <ListingCard listings={buyOrders} selectListing={selectListing}/>
                        }
                        {page == "sell" && book.listings &&
                            <ListingCard listings={sellOrders} selectListing={selectListing}/>
                        }
                        {page == "stats" &&
                            <PriceHistoryPanel item={item} rarityId={rarity.id} />
                        }
                    </View>
                )}
            />
            {selectedListing && (
                <Modal visible onClose={() => setSelectedListing(null)} title={selectedListing.orderType == "buy" ? "Sell to order" : "Buy from order"} className="gap-3">
                    <View className="flex-row gap-3 justify-between items-center">
                        <View className="flex-row gap-3 flex-1">
                            <ItemIcon item={itemRefOf(selectedListing)} rarity={selectedListing.rarity} size={36}/>
                            <View className="gap-0.5 flex-1">
                                <View className="flex-row gap-2">
                                    <Text className="text-textPrimary font-medium shrink" numberOfLines={1}>
                                        {itemNameOf(selectedListing)}
                                    </Text>
                                    <Text className="text-textMuted text-xs shrink" numberOfLines={1}>
                                        {selectedListing.userName}
                                    </Text>
                                </View>
                                <Text className="text-textMuted text-xs">
                                    ×{GameDataUtil.formatCompactNumber(selectedListing.quantity)}
                                </Text>
                            </View>
                        </View>
                        <Gold prefix="Each " amount={selectedListing.unitPrice} exact className="text-textSecondary text-sm" />
                    </View>
                    <AmountInput
                        label={`${selectedListing.orderType == "buy" ? "Sell" : "Buy"} amount (max ${GameDataUtil.formatCompactNumber(maxTradable(selectedListing))})`}
                        max={maxTradable(selectedListing)}
                        value={amountText}
                        onChangeText={setAmountText}
                        onChangeNumber={setAmount}
                    />
                    <ModalFooter>
                        <Button
                            title={selectedListing.orderType == "buy" ? 
                                `Sell ${GameDataUtil.formatCompactNumber(amount ?? 0)} for ${GameDataUtil.formatCompactNumber((amount ?? 0) * selectedListing.unitPrice)}` :
                                `Buy ${GameDataUtil.formatCompactNumber(amount ?? 0)} for ${GameDataUtil.formatCompactNumber((amount ?? 0) * selectedListing.unitPrice)}`}
                            rightIcon={<CoinIcon />}
                            size="md"
                            fullWidth
                            disabled={!amount}
                            loading={listingStatus == "loading"}
                            onPress={() => actionOrder(selectedListing, amount ?? 0)}
                        />
                    </ModalFooter>
                </Modal>
            )}
        </Modal>
    );
}

