import { useState } from "react";
import { View } from "react-native";
import type { PriceRange } from "@idlerpg/shared";
import { SegmentedControl } from "@/components/primitives/SegmentedControl";
import { SwipeTabsIgnore } from "@/components/primitives/SwipeableTabs";
import type { ItemRef } from "@/util/items";
import { usePriceHistory } from "./usePriceHistory";
import { PriceSummary } from "./PriceSummary";
import { PriceLineChart } from "./PriceLineChart";
import { PriceRangeStats } from "./PriceRangeStats";
import { PriceHistorySkeleton } from "./PriceHistorySkeleton";
import { PriceHistoryMessage } from "./PriceHistoryMessage";
import { formatNoTradesMessage } from "./format";
import { CONTENT_BOX } from "./styles";

const RANGE_OPTIONS: { value: PriceRange; label: string }[] = [
    { value: "24h", label: "24h" },
    { value: "7d", label: "7d" },
    { value: "30d", label: "30d" },
    { value: "all", label: "All" },
];

const DEFAULT_RANGE: PriceRange = "7d";

type PriceHistoryPanelProps = {
    item: ItemRef;
    rarityId: string;
};

export function PriceHistoryPanel({ item, rarityId }: PriceHistoryPanelProps) {
    const [range, setRange] = useState<PriceRange>(DEFAULT_RANGE);
    const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
    const { history, loading, error } = usePriceHistory(item, rarityId, range);
    const selectedPoint = history && selectedIndex !== null ? history.points[selectedIndex] ?? null : null;

    function renderContent() {
        if (error) {
            return <PriceHistoryMessage message={error} tone="error" />;
        }

        if (!history) {
            return <PriceHistorySkeleton />;
        }

        if (history.points.length === 0) {
            return <PriceHistoryMessage message={formatNoTradesMessage(history.range)} />;
        }

        return (
            <View className={loading ? `${CONTENT_BOX} opacity-50` : CONTENT_BOX}>
                <PriceSummary points={history.points} range={history.range} bucketMs={history.bucketMs} selected={selectedPoint} />
                <SwipeTabsIgnore>
                    <PriceLineChart history={history} selectedIndex={selectedIndex} onSelect={setSelectedIndex} />
                </SwipeTabsIgnore>
                <PriceRangeStats points={history.points} />
            </View>
        );
    }

    return (
        <View className="gap-2">
            <SegmentedControl options={RANGE_OPTIONS} value={range} onChange={setRange} />
            {renderContent()}
        </View>
    );
}
