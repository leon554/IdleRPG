import { PRICE_RANGE_CONFIG, type PriceHistory, type PricePoint } from "@idlerpg/shared";

export const CHART_HEIGHT = 140;
export const PRICE_LABEL_GUTTER = 36;
export const TIME_AXIS_HEIGHT = 14;
export const TIME_AXIS_GAP = 4;

const PADDING_TOP = 8;
const PADDING_BOTTOM = 8;
const LATEST_DOT_ROOM = 6;
const PRICE_HEADROOM_RATIO = 0.1;

export type Coordinate = { x: number; y: number };

export type GridLine = { price: number; y: number };

type ChartGeometry = {
    averageLinePath: string;
    priceRangeBandPath: string;
    latestPoint: Coordinate;
    pointCoordinates: Coordinate[];
    singlePointRange: { x: number; top: number; bottom: number } | null;
    gridLines: GridLine[];
    gridWidth: number;
    axisStartTime: number;
};

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

const toSvgPath = (coordinates: Coordinate[]) =>
    coordinates.map(({ x, y }, index) => `${index === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ");

function createTimeAxis(history: PriceHistory, plotWidth: number) {
    const endTime = Date.now();
    const lookbackMs = PRICE_RANGE_CONFIG[history.range].lookbackMs;
    const firstBucketTime = Date.parse(history.points[0].bucket);
    const startTime = lookbackMs === null
        ? Math.min(firstBucketTime, endTime - history.bucketMs)
        : endTime - lookbackMs;

    const toX = (point: PricePoint) => {
        const bucketMiddleTime = Date.parse(point.bucket) + history.bucketMs / 2;
        const progress = (bucketMiddleTime - startTime) / (endTime - startTime);
        return clamp(progress * plotWidth, 0, plotWidth);
    };

    return { startTime, toX };
}

function createPriceAxis(points: PricePoint[]) {
    const lowestPrice = Math.min(...points.map((point) => point.low));
    const highestPrice = Math.max(...points.map((point) => point.high));
    const headroom = highestPrice > lowestPrice
        ? (highestPrice - lowestPrice) * PRICE_HEADROOM_RATIO
        : Math.max(1, highestPrice * 0.05);

    const minPrice = Math.max(0, lowestPrice - headroom);
    const maxPrice = highestPrice + headroom;
    const plotHeight = CHART_HEIGHT - PADDING_TOP - PADDING_BOTTOM;

    const toY = (price: number) => {
        const progress = (price - minPrice) / (maxPrice - minPrice);
        return PADDING_TOP + (1 - progress) * plotHeight;
    };

    const gridPrices = [maxPrice, (maxPrice + minPrice) / 2, minPrice];
    return { toY, gridLines: gridPrices.map((price) => ({ price, y: toY(price) })) };
}

export function nearestPointIndex(coordinates: Coordinate[], x: number): number {
    let nearest = 0;
    for (let i = 1; i < coordinates.length; i++) {
        if (Math.abs(coordinates[i].x - x) < Math.abs(coordinates[nearest].x - x)) nearest = i;
    }
    return nearest;
}

export function buildChartGeometry(history: PriceHistory, width: number): ChartGeometry {
    const { points } = history;
    const plotWidth = Math.max(width - PRICE_LABEL_GUTTER - LATEST_DOT_ROOM, 1);
    const timeAxis = createTimeAxis(history, plotWidth);
    const priceAxis = createPriceAxis(points);

    const pointAt = (point: PricePoint, price: number): Coordinate => ({ x: timeAxis.toX(point), y: priceAxis.toY(price) });

    const averageLine = points.map((point) => pointAt(point, point.avg));
    const highEdge = points.map((point) => pointAt(point, point.high));
    const lowEdge = points.map((point) => pointAt(point, point.low)).reverse();

    const latest = points[points.length - 1];
    const singlePointRange = points.length === 1
        ? { x: timeAxis.toX(latest), top: priceAxis.toY(latest.high), bottom: priceAxis.toY(latest.low) }
        : null;

    return {
        averageLinePath: toSvgPath(averageLine),
        priceRangeBandPath: `${toSvgPath([...highEdge, ...lowEdge])} Z`,
        latestPoint: averageLine[averageLine.length - 1],
        pointCoordinates: averageLine,
        singlePointRange,
        gridLines: priceAxis.gridLines,
        gridWidth: plotWidth + LATEST_DOT_ROOM,
        axisStartTime: timeAxis.startTime,
    };
}
