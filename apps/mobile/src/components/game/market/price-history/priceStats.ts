import type { PricePoint } from "@idlerpg/shared";

const FLAT_CHANGE_THRESHOLD = 0.05;

export type PriceTrend = "up" | "down" | "flat";

export function getPercentChange(points: PricePoint[]): number | null {
    if (points.length < 2) return null;

    const firstAverage = points[0].avg;
    const latestAverage = points[points.length - 1].avg;
    return ((latestAverage - firstAverage) / firstAverage) * 100;
}

export function getTrend(percentChange: number | null): PriceTrend {
    if (percentChange === null || Math.abs(percentChange) < FLAT_CHANGE_THRESHOLD) return "flat";
    return percentChange > 0 ? "up" : "down";
}

export function summarizePoints(points: PricePoint[]) {
    return {
        low: Math.min(...points.map((point) => point.low)),
        high: Math.max(...points.map((point) => point.high)),
        volume: points.reduce((total, point) => total + point.volume, 0),
        trades: points.reduce((total, point) => total + point.trades, 0),
    };
}
