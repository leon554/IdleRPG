export namespace Util{
    export function removeObjectKey<T extends object, K extends keyof T>(obj: T, key: K): Omit<T, K> {
        return Object.fromEntries(
            Object.entries(obj).filter(([entryKey]) => entryKey !== String(key)),
        ) as Omit<T, K>;
    }
    export function groupByKey<T extends object, K extends keyof T>(rows: T[], key: K) {
        const map = new Map<T[K], Omit<T, K>[]>();
        for (const row of rows) {
            const { [key]: k, ...rest } = row;
            let list = map.get(k);
            if (!list) map.set(k, (list = []));
            list.push(rest);
        }
        return map;
    }
    export const createStaticCache = <T>(loader: () => Promise<T>) => {
        let cached: Promise<T> | null = null;

        return {
            get: (): Promise<T> => {
                if (!cached) {
                    cached = loader().catch((err) => {
                        cached = null;
                        throw err;
                    });
                }
                return cached;
            },
            invalidate: (): void => {
                cached = null;
            },
        };
    };

    // In-memory cache of values by key that expire after ttlMs. Concurrent misses for one key share a
    // single load, a failed load isn't cached, and the oldest entry is dropped beyond maxEntries.
    // Per process: with several API instances each has its own copy, so staleness is bounded by ttlMs.
    export const createTtlCache = <T>(ttlMs: number, maxEntries = 1000) => {
        const entries = new Map<string, { expiresAt: number; value: Promise<T> }>();

        return {
            get: (key: string, loader: () => Promise<T>): Promise<T> => {
                const hit = entries.get(key);
                if (hit && hit.expiresAt > Date.now()) return hit.value;

                const value = loader().catch((err) => {
                    if (entries.get(key)?.value === value) entries.delete(key);
                    throw err;
                });
                entries.delete(key); // re-insert so Map order stays oldest-first
                entries.set(key, { expiresAt: Date.now() + ttlMs, value });
                if (entries.size > maxEntries) entries.delete(entries.keys().next().value!);
                return value;
            },
            invalidatePrefix: (prefix: string): void => {
                for (const key of entries.keys()) if (key.startsWith(prefix)) entries.delete(key);
            },
        };
    };
}