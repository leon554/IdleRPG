import { Text, View } from "react-native";
import type { PricePoint } from "@idlerpg/shared";
import type { PriceRange } from "@idlerpg/shared/src/gameData";
import { Gold } from "@/components/game/Gold";
import { formatPercentChange, formatRangeLabel } from "./format";
import { getPercentChange, getTrend, type PriceTrend } from "./priceStats";
import { SUMMARY_CHANGE_TEXT, SUMMARY_LABEL_TEXT, SUMMARY_PRICE_TEXT, SUMMARY_ROW } from "./styles";

const TREND_TEXT_COLOR: Record<PriceTrend, string> = {
    up: "text-success",
    down: "text-danger",
    flat: "text-textMuted",
};

type PriceSummaryProps = {
    points: PricePoint[];
    range: PriceRange;
};

export function PriceSummary({ points, range }: PriceSummaryProps) {
    const latestAverage = points[points.length - 1].avg;
    const percentChange = getPercentChange(points);
    const trendColor = TREND_TEXT_COLOR[getTrend(percentChange)];

    return (
        <View className={SUMMARY_ROW}>
            <View className="gap-0.5">
                <Text className={`${SUMMARY_LABEL_TEXT} text-textMuted`}>Avg price</Text>
                <Gold amount={latestAverage} className={`${SUMMARY_PRICE_TEXT} text-textPrimary`} iconSize={18} />
            </View>

            <View className="items-end gap-0.5">
                <Text className={`${SUMMARY_LABEL_TEXT} text-textMuted`}>{formatRangeLabel(range)}</Text>
                <Text className={`${SUMMARY_CHANGE_TEXT} ${trendColor}`}>{formatPercentChange(percentChange)}</Text>
            </View>
        </View>
    );
}
