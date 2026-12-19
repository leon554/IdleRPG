import { useCallback, useEffect, useState } from "react";
import type { PriceHistory, PriceRange } from "@idlerpg/shared";
import { fetchPriceHistory, marketStore } from "@/stores/market";
import { useStore } from "@/lib/store";
import { errorMessage } from "@/lib/api-service-layer/errors";
import type { ItemRef } from "@/util/items";

type PriceHistoryState = {
    history: PriceHistory | null;
    loading: boolean;
    error: string | null;
    refresh: () => Promise<void>;
};

type Settled = {
    request: string;
    summaries: unknown;
    history: PriceHistory | null;
    error: string | null;
};

export function usePriceHistory(item: ItemRef, rarityId: string, range: PriceRange): PriceHistoryState {
    const { type, id } = item;
    const [settled, setSettled] = useState<Settled | null>(null);
    const summaries = useStore(marketStore, (state) => state.summaries);
    const request = `${type}:${id}:${rarityId}:${range}`;

    const load = useCallback(() => fetchPriceHistory({ type, id }, rarityId, range), [type, id, rarityId, range]);

    useEffect(() => {
        let isLatestRequest = true;

        load()
            .then((history) => {
                if (isLatestRequest) setSettled({ request, summaries, history, error: null });
            })
            .catch((requestError) => {
                if (isLatestRequest) setSettled((previous) => ({ request, summaries, history: previous?.history ?? null, error: errorMessage(requestError) }));
            });

        return () => {
            isLatestRequest = false;
        };
    }, [load, request, summaries]);

    const refresh = useCallback(async () => {
        const history = await load();
        setSettled({ request, summaries, history, error: null });
    }, [load, request, summaries]);

    const loading = settled?.request !== request || settled.summaries !== summaries;
    const history = settled?.history ?? null;
    const visibleHistory = history?.range === range || loading ? history : null;

    return { history: visibleHistory, loading, error: loading ? null : settled.error, refresh };
}
