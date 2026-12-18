import { useMemo, useState } from "react";
import { Text, View, type GestureResponderEvent, type LayoutChangeEvent } from "react-native";
import Svg, { Circle, Line, Path } from "react-native-svg";
import type { PriceHistory } from "@idlerpg/shared";
import { GameDataUtil } from "@/util/game-data-util";
import { colors } from "@/theme";
import { haptics } from "@/lib/haptics";
import {
    buildChartGeometry,
    nearestPointIndex,
    CHART_HEIGHT,
    PRICE_LABEL_GUTTER,
    TIME_AXIS_GAP,
    TIME_AXIS_HEIGHT,
    type GridLine,
} from "./chartGeometry";
import { formatAxisTime } from "./format";

const PRICE_LABEL_HEIGHT = 14;
const PRICE_LABEL_OFFSET = 4;

const priceLabelTop = (gridLine: GridLine) =>
    Math.min(Math.max(gridLine.y - PRICE_LABEL_HEIGHT / 2, 0), CHART_HEIGHT - PRICE_LABEL_HEIGHT);

type PriceLineChartProps = {
    history: PriceHistory;
    selectedIndex: number | null;
    onSelect: (index: number | null) => void;
};

export function PriceLineChart({ history, selectedIndex, onSelect }: PriceLineChartProps) {
    const [width, setWidth] = useState(0);
    const chart = useMemo(() => (width > 0 ? buildChartGeometry(history, width) : null), [history, width]);

    const selectAt = (event: GestureResponderEvent) => {
        if (!chart) return;
        const index = nearestPointIndex(chart.pointCoordinates, event.nativeEvent.locationX);
        if (index !== selectedIndex) {
            haptics.selection();
            onSelect(index);
        }
    };
    const clearSelection = () => onSelect(null);

    const selected = chart && selectedIndex !== null ? chart.pointCoordinates[selectedIndex] ?? null : null;

    const handleLayout = (event: LayoutChangeEvent) => setWidth(event.nativeEvent.layout.width);

    return (
        <View>
            <View
                style={{ height: CHART_HEIGHT }}
                onLayout={handleLayout}
                onStartShouldSetResponder={() => true}
                onResponderGrant={selectAt}
                onResponderMove={selectAt}
                onResponderRelease={clearSelection}
                onResponderTerminate={clearSelection}
                onResponderTerminationRequest={() => true}
            >
                {chart && (
                    <>
                        <Svg width={width} height={CHART_HEIGHT} pointerEvents="none">
                            {chart.gridLines.map((gridLine) => (
                                <Line
                                    key={gridLine.y}
                                    x1={0}
                                    x2={chart.gridWidth}
                                    y1={gridLine.y}
                                    y2={gridLine.y}
                                    stroke={colors.border}
                                    strokeWidth={1}
                                    strokeDasharray="3 4"
                                />
                            ))}

                            <Path d={chart.priceRangeBandPath} fill={colors.primary} fillOpacity={0.15} />

                            {chart.singlePointRange && (
                                <Line
                                    x1={chart.singlePointRange.x}
                                    x2={chart.singlePointRange.x}
                                    y1={chart.singlePointRange.top}
                                    y2={chart.singlePointRange.bottom}
                                    stroke={colors.primary}
                                    strokeOpacity={0.4}
                                    strokeWidth={6}
                                    strokeLinecap="round"
                                />
                            )}

                            <Path
                                d={chart.averageLinePath}
                                fill="none"
                                stroke={colors.primary}
                                strokeWidth={2}
                                strokeLinejoin="round"
                                strokeLinecap="round"
                            />

                            {selected ? (
                                <>
                                    <Line
                                        x1={selected.x}
                                        x2={selected.x}
                                        y1={0}
                                        y2={CHART_HEIGHT}
                                        stroke={colors.textMuted}
                                        strokeWidth={1}
                                    />
                                    <Circle
                                        cx={selected.x}
                                        cy={selected.y}
                                        r={5}
                                        fill={colors.textPrimary}
                                        stroke={colors.primary}
                                        strokeWidth={2}
                                    />
                                </>
                            ) : (
                                <Circle
                                    cx={chart.latestPoint.x}
                                    cy={chart.latestPoint.y}
                                    r={4}
                                    fill={colors.primary}
                                    stroke={colors.surfaceRaised}
                                    strokeWidth={2}
                                />
                            )}
                        </Svg>

                        <View pointerEvents="none" className="absolute inset-0">
                        {chart.gridLines.map((gridLine) => (
                            <Text
                                key={gridLine.y}
                                className="absolute text-[10px] text-textMuted"
                                style={{ left: chart.gridWidth + PRICE_LABEL_OFFSET, top: priceLabelTop(gridLine) }}
                                numberOfLines={1}
                            >
                                {GameDataUtil.formatCompactNumber(gridLine.price, 1)}
                            </Text>
                        ))}
                        </View>
                    </>
                )}
            </View>

            <View
                className="flex-row items-center justify-between"
                style={{ height: TIME_AXIS_HEIGHT, marginTop: TIME_AXIS_GAP, marginRight: PRICE_LABEL_GUTTER }}
            >
                {chart && (
                    <>
                        <Text className="text-[10px] text-textMuted">{formatAxisTime(chart.axisStartTime, history.range)}</Text>
                        <Text className="text-[10px] text-textMuted">Now</Text>
                    </>
                )}
            </View>
        </View>
    );
}
