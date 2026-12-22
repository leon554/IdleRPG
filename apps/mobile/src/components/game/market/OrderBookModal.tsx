import { View } from "react-native";
import type { ActiveListing, Rarity } from "@idlerpg/shared";
import { Modal } from "@/components/primitives/Modal";
import { SegmentedControl } from "@/components/primitives/SegmentedControl";
import { SwipeableTabs, useSwipeableTabs } from "@/components/primitives/SwipeableTabs";
import { useCallback, useMemo, useState } from "react";
import ListingCard from "./ListingCard";
import { PriceHistoryPanel } from "./price-history/PriceHistoryPanel";
import { LoadState } from "@/components/primitives/LoadState";
import type { ItemRef } from "@/util/items";
import { useOrderBook } from "./useOrderBook";
import { useRefresh } from "@/hooks/useRefresh";
import { FillListingModal } from "./FillListingModal";

type OrderBookTab = "buy" | "sell" | "stats";
const ORDER_BOOK_TABS: readonly OrderBookTab[] = ["buy", "sell", "stats"];

export function OrderBookModal({ item, rarity, onClose }: { item: ItemRef & { name?: string }; rarity: Rarity; onClose: () => void }) {
    const book = useOrderBook(item, rarity.id)
    const { refreshing, onRefresh } = useRefresh(book.refresh)

    const tabs = useSwipeableTabs(ORDER_BOOK_TABS, "buy")
    const [selectedListing, setSelectedListing] = useState<ActiveListing | null>(null)
    const selectListing = useCallback((listing: ActiveListing) => setSelectedListing(listing), [])

    const sellOrders = useMemo(() => (book.listings ?? []).filter(l => l.orderType == "buy").sort((a, b) => b.unitPrice - a.unitPrice), [book.listings])
    const buyOrders = useMemo(() => (book.listings ?? []).filter(l => l.orderType == "sell").sort((a, b) => a.unitPrice - b.unitPrice), [book.listings])

    return (
        <Modal visible onClose={onClose} title={`${rarity.name} ${item.name ?? ''}`.trim()} scrollable={false} dragFromContent={false} fixedHeight closeButton className="gap-2">
            <SegmentedControl
                options={[{ value: "buy", label: "Buy" }, { value: "sell", label: "Sell" }, { value: "stats", label: "Info" }]}
                value={tabs.value}
                onChange={tabs.select}
                position={tabs.position}
            />
            <SwipeableTabs
                {...tabs}
                className="grow shrink"
                renderPage={(page) => (
                    <View className="flex-1">
                        {page != "stats" && !book.listings &&
                            <LoadState failed={book.error !== null} errorMessage={book.error ?? ""} onRetry={book.retry} />
                        }
                        {page == "buy" && book.listings &&
                            <ListingCard listings={buyOrders} selectListing={selectListing} refreshing={refreshing} onRefresh={onRefresh} />
                        }
                        {page == "sell" && book.listings &&
                            <ListingCard listings={sellOrders} selectListing={selectListing} refreshing={refreshing} onRefresh={onRefresh} />
                        }
                        {page == "stats" &&
                            <PriceHistoryPanel item={item} rarityId={rarity.id} />
                        }
                    </View>
                )}
            />
            {selectedListing && <FillListingModal listing={selectedListing} onClose={() => setSelectedListing(null)} />}
        </Modal>
    );
}

