import { useCallback, useEffect, useRef, useState } from "react";
import type { PlayerTrade } from "@idlerpg/shared";
import { fetchPlayerTrades, marketStore } from "@/stores/market";
import { useStore } from "@/lib/store";
import { errorMessage } from "@/lib/api-service-layer/errors";
import { toast } from "@/components/primitives/Toast";

type Settled = {
    search: string;
    trades: PlayerTrade[];
    nextCursor: string | null;
    error: string | null;
};

export function useTradeHistory(search: string) {
    const summaries = useStore(marketStore, (state) => state.summaries);
    const [settled, setSettled] = useState<Settled | null>(null);
    const [loadingMore, setLoadingMore] = useState(false);
    const latestRequest = useRef(0);

    const loadFirstPage = useCallback(async () => {
        const request = ++latestRequest.current;
        const isLatestRequest = () => request === latestRequest.current;

        try {
            const page = await fetchPlayerTrades({ search });
            if (isLatestRequest()) setSettled({ search, ...page, error: null });
        } catch (error) {
            if (isLatestRequest()) {
                setSettled((previous) => ({
                    search,
                    trades: previous?.search === search ? previous.trades : [],
                    nextCursor: previous?.search === search ? previous.nextCursor : null,
                    error: errorMessage(error),
                }));
            }
            throw error;
        }
    }, [search]);

    useEffect(() => {
        loadFirstPage().catch(() => {});
    }, [loadFirstPage, summaries]);

    const loading = settled?.search !== search;
    const nextCursor = loading ? null : settled.nextCursor;

    const loadMore = async () => {
        if (!nextCursor || loadingMore) return;

        setLoadingMore(true);
        try {
            const page = await fetchPlayerTrades({ search, cursor: nextCursor });
            setSettled((previous) =>
                previous?.nextCursor === nextCursor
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
