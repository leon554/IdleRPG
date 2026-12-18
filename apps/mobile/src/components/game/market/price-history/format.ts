import type { PriceRange } from "@idlerpg/shared";

const RANGE_NAMES: Record<PriceRange, string> = {
    "24h": "24 hours",
    "7d": "7 days",
    "30d": "30 days",
    all: "all time",
};

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const padTwoDigits = (value: number) => String(value).padStart(2, "0");

export function formatRangeLabel(range: PriceRange) {
    return range === "all" ? "All time" : `Last ${RANGE_NAMES[range]}`;
}

export function formatNoTradesMessage(range: PriceRange) {
    return range === "all" ? "No trades in this market yet" : `No trades in the last ${RANGE_NAMES[range]}`;
}

export function formatPercentChange(percentChange: number | null) {
    if (percentChange === null) return "—";

    const sign = percentChange > 0 ? "+" : "";
    return `${sign}${percentChange.toFixed(1)}%`;
}

export function formatAxisTime(timestamp: number, range: PriceRange) {
    const date = new Date(timestamp);

    if (range === "24h") return `${padTwoDigits(date.getHours())}:${padTwoDigits(date.getMinutes())}`;

    const dayAndMonth = `${date.getDate()} ${MONTHS[date.getMonth()]}`;
    const isPastYear = date.getFullYear() !== new Date().getFullYear();
    return range === "all" && isPastYear ? `${dayAndMonth} ${date.getFullYear()}` : dayAndMonth;
}

const DAY_MS = 24 * 60 * 60 * 1000;

export function formatPointTime(bucket: string, bucketMs: number) {
    const date = new Date(Date.parse(bucket));
    const dayAndMonth = `${date.getDate()} ${MONTHS[date.getMonth()]}`;
    const withYear = date.getFullYear() !== new Date().getFullYear() ? `${dayAndMonth} ${date.getFullYear()}` : dayAndMonth;
    if (bucketMs >= DAY_MS) return withYear;
    return `${withYear}, ${padTwoDigits(date.getHours())}:${padTwoDigits(date.getMinutes())}`;
}
