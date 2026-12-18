import { View } from "react-native";
import { Skeleton } from "@/components/primitives/Skeleton";
import { SkeletonText } from "@/components/primitives/SkeletonText";
import { CHART_HEIGHT, PRICE_LABEL_GUTTER, TIME_AXIS_GAP, TIME_AXIS_HEIGHT } from "./chartGeometry";
import {
    CONTENT_BOX,
    STAT_CELL,
    STAT_LABEL_TEXT,
    STAT_VALUE_TEXT,
    STATS_ROW,
    SUMMARY_CHANGE_TEXT,
    SUMMARY_LABEL_TEXT,
    SUMMARY_PRICE_TEXT,
    SUMMARY_ROW,
} from "./styles";

const STAT_COUNT = 4;

type PriceHistorySkeletonProps = {
    pulse?: boolean;
};

export function PriceHistorySkeleton({ pulse = true }: PriceHistorySkeletonProps) {
    return (
        <View className={CONTENT_BOX} accessibilityLabel="Loading price history">
            <View className={SUMMARY_ROW}>
                <View className="gap-0.5">
                    <SkeletonText className={SUMMARY_LABEL_TEXT} width={56} pulse={pulse} raised />
                    <SkeletonText className={SUMMARY_PRICE_TEXT} width={88} pulse={pulse} raised />
                </View>
                <View className="items-end gap-0.5">
                    <SkeletonText className={SUMMARY_LABEL_TEXT} width={72} pulse={pulse} raised />
                    <SkeletonText className={SUMMARY_CHANGE_TEXT} width={48} pulse={pulse} raised />
                </View>
            </View>

            <View>
                <Skeleton height={CHART_HEIGHT} radius={6} pulse={pulse} raised />
                <View style={{ height: TIME_AXIS_HEIGHT, marginTop: TIME_AXIS_GAP, marginRight: PRICE_LABEL_GUTTER }} />
            </View>

            <View className={STATS_ROW}>
                {Array.from({ length: STAT_COUNT }, (_, index) => (
                    <View key={index} className={STAT_CELL}>
                        <SkeletonText className={STAT_LABEL_TEXT} width={36} pulse={pulse} raised />
                        <SkeletonText className={STAT_VALUE_TEXT} width={44} pulse={pulse} raised />
                    </View>
                ))}
            </View>
        </View>
    );
}
