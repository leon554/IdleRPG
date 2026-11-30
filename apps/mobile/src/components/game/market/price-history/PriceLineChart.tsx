import { useMemo, useState } from "react";
import { Text, View, type LayoutChangeEvent } from "react-native";
import Svg, { Circle, Line, Path } from "react-native-svg";
import type { PriceHistory } from "@idlerpg/shared";
import { GameDataUtil } from "@/util/game-data-util";
import { colors } from "@/theme";
import {
    buildChartGeometry,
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

export function PriceLineChart({ history }: { history: PriceHistory }) {
    const [width, setWidth] = useState(0);
    const chart = useMemo(() => (width > 0 ? buildChartGeometry(history, width) : null), [history, width]);

    const handleLayout = (event: LayoutChangeEvent) => setWidth(event.nativeEvent.layout.width);

    return (
        <View>
            <View style={{ height: CHART_HEIGHT }} onLayout={handleLayout}>
                {chart && (
                    <>
                        <Svg width={width} height={CHART_HEIGHT}>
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

                            <Circle
                                cx={chart.latestPoint.x}
                                cy={chart.latestPoint.y}
                                r={4}
                                fill={colors.primary}
                                stroke={colors.surface}
                                strokeWidth={2}
                            />
                        </Svg>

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
