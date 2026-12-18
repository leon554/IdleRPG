import { Text, View } from "react-native";
import type { PricePoint, PriceRange } from "@idlerpg/shared";
import { Gold } from "@/components/game/Gold";
import { formatPercentChange, formatPointTime, formatRangeLabel } from "./format";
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
    bucketMs: number;
    selected: PricePoint | null;
};

export function PriceSummary({ points, range, bucketMs, selected }: PriceSummaryProps) {
    if (selected) return <SelectedPointSummary point={selected} bucketMs={bucketMs} />;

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

function SelectedPointSummary({ point, bucketMs }: { point: PricePoint; bucketMs: number }) {
    const singlePrice = point.low === point.high;
    return (
        <View className={SUMMARY_ROW}>
            <View className="gap-0.5">
                <Text className={`${SUMMARY_LABEL_TEXT} text-textMuted`}>{formatPointTime(point.bucket, bucketMs)}</Text>
                <Gold amount={point.avg} className={`${SUMMARY_PRICE_TEXT} text-textPrimary`} iconSize={18} />
            </View>

            <View className="items-end gap-0.5">
                <Text className={`${SUMMARY_LABEL_TEXT} text-textMuted`}>
                    {point.trades.toLocaleString()} trade{point.trades === 1 ? "" : "s"}
                </Text>
                {singlePrice ? (
                    <Gold amount={point.low} className={`${SUMMARY_CHANGE_TEXT} text-textSecondary`} />
                ) : (
                    <View className="flex-row items-center">
                        <Gold amount={point.low} className={`${SUMMARY_CHANGE_TEXT} text-textSecondary`} />
                        <Text className={`${SUMMARY_CHANGE_TEXT} text-textMuted`}> – </Text>
                        <Gold amount={point.high} className={`${SUMMARY_CHANGE_TEXT} text-textSecondary`} />
                    </View>
                )}
            </View>
        </View>
    );
}
