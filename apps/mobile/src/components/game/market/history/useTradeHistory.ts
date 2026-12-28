import { useCallback, useEffect, useRef, useState } from "react";
import type { ItemFilters, PlayerTrade } from "@idlerpg/shared";
import { fetchPlayerTrades, marketStore } from "@/stores/market";
import { useStore } from "@/lib/store";
import { errorMessage } from "@/lib/api-service-layer/errors";
import { toast } from "@/components/primitives/Toast";

type Settled = {
    query: ItemFilters;
    trades: PlayerTrade[];
    nextCursor: string | null;
    error: string | null;
};

export function useTradeHistory(query: ItemFilters) {
    const summaries = useStore(marketStore, (state) => state.summaries);
    const [settled, setSettled] = useState<Settled | null>(null);
    const [loadingMore, setLoadingMore] = useState(false);
    const latestRequest = useRef(0);

    const loadFirstPage = useCallback(async () => {
        const request = ++latestRequest.current;
        const isLatestRequest = () => request === latestRequest.current;

        try {
            const page = await fetchPlayerTrades(query);
            if (isLatestRequest()) setSettled({ query, ...page, error: null });
        } catch (error) {
            if (isLatestRequest()) {
                setSettled((previous) => ({
                    query,
                    trades: previous?.query === query ? previous.trades : [],
                    nextCursor: previous?.query === query ? previous.nextCursor : null,
                    error: errorMessage(error),
                }));
            }
            throw error;
        }
    }, [query]);

    useEffect(() => {
        loadFirstPage().catch(() => {});
    }, [loadFirstPage, summaries]);

    const loading = settled?.query !== query;
    const nextCursor = loading ? null : settled.nextCursor;

    const loadMore = async () => {
        if (!nextCursor || loadingMore) return;

        setLoadingMore(true);
        try {
            const page = await fetchPlayerTrades(query, nextCursor);
            setSettled((previous) =>
                previous?.query === query && previous.nextCursor === nextCursor
                    ? { ...previous, trades: [...previous.trades, ...page.trades], nextCursor: page.nextCursor }
                    : previous,
            );
        } catch (error) {
            toast.error(errorMessage(error));
        } finally {
            setLoadingMore(false);
        }
    };

    return {
        trades: settled?.trades ?? [],
        loading,
        loadingMore,
        error: loading ? null : settled.error,
        loadMore,
        refresh: loadFirstPage,
    };
}
