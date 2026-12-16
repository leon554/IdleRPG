const DAY_MS = 86_400_000;

const toUtcDay = (ms: number) => new Date(ms).toISOString().slice(0, 10);

export function lastDays(count: number, now = Date.now()): string[] {
    const today = Date.parse(`${toUtcDay(now)}T00:00:00Z`);
    return Array.from({ length: count }, (_, i) => toUtcDay(today - (count - 1 - i) * DAY_MS));
}

export function addMissingDays<T extends { date: string }>(rows: T[], count: number): { date: string; row: T | null }[] {
    const byDate = new Map(rows.map((r) => [r.date, r]));
    return lastDays(count).map((date) => ({ date, row: byDate.get(date) ?? null }));
}
