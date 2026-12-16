const numberFormat = new Intl.NumberFormat();

export const formatNumber = (n: number) => numberFormat.format(n);

export const formatItemName = (item: { rarityName: string; name: string }) => `${item.rarityName} ${item.name}`;

export const formatDate = (iso: string | null) => (iso ? new Date(iso).toLocaleString() : "—");

const compactFormat = new Intl.NumberFormat(undefined, { notation: "compact", maximumFractionDigits: 1 });

export const formatCompact = (n: number) => compactFormat.format(n);

export function formatPrice(price: number | null) {
    if (price === null) return "—";
    return price >= 100 ? formatNumber(Math.round(price)) : price.toFixed(2);
}

export const formatSigned = (n: number) => `${n > 0 ? "+" : ""}${formatNumber(n)}`;

const dayFormat = new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric", timeZone: "UTC" });

export const formatDay = (day: string) => dayFormat.format(new Date(`${day}T00:00:00Z`));

export function formatAgo(iso: string | null, now = Date.now()) {
    if (!iso) return "never";
    const minutes = Math.max(0, Math.round((now - Date.parse(iso)) / 60_000));
    if (minutes < 1) return "just now";
    if (minutes < 60) return `${minutes} min ago`;
    return `${Math.round(minutes / 60)} h ago`;
}
