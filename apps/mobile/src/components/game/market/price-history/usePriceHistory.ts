import { useEffect, useState } from "react";
import type { PriceHistory } from "@idlerpg/shared";
import type { PriceRange } from "@idlerpg/shared/src/gameData";
import { fetchPriceHistory, marketStore } from "@/stores/market";
import { useStore } from "@/lib/store";
import { errorMessage } from "@/lib/api-service-layer/errors";
import type { ItemRef } from "../../item/itemImages";

type PriceHistoryState = {
    history: PriceHistory | null;
    loading: boolean;
    error: string | null;
};

export function usePriceHistory(item: ItemRef, rarityId: string, range: PriceRange): PriceHistoryState {
    const [history, setHistory] = useState<PriceHistory | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const summaries = useStore(marketStore, (state) => state.summaries);

    useEffect(() => {
        let isLatestRequest = true;

        setLoading(true);
        setError(null);

        fetchPriceHistory(item, rarityId, range)
            .then((result) => {
                if (isLatestRequest) setHistory(result);
            })
            .catch((requestError) => {
                if (isLatestRequest) setError(errorMessage(requestError));
            })
            .finally(() => {
                if (isLatestRequest) setLoading(false);
            });

        return () => {
            isLatestRequest = false;
        };
    }, [item.type, item.id, rarityId, range, summaries]);

    const isForSelectedRange = history?.range === range;
    const visibleHistory = isForSelectedRange || loading ? history : null;

    return { history: visibleHistory, loading, error };
}
