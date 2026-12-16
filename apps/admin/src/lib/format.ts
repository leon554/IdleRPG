const numberFormat = new Intl.NumberFormat();

export const formatNumber = (n: number) => numberFormat.format(n);

export const formatDate = (iso: string | null) => (iso ? new Date(iso).toLocaleString() : "—");

export const BAN_DURATION_LABELS: Record<number, string> = { 24: "1 day", 72: "3 days", 168: "7 days", 720: "30 days" };
