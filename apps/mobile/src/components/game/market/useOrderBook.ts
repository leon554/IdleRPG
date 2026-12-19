import { useCallback, useEffect, useState } from "react";
import type { ActiveListing } from "@idlerpg/shared";
import { fetchOrderBook, marketStore } from "@/stores/market";
import { useStore } from "@/lib/store";
import { errorMessage } from "@/lib/api-service-layer/errors";
import type { ItemRef } from "@/util/items";

type OrderBookState = {
    listings: ActiveListing[] | null;
    current: boolean;
    error: string | null;
    retry: () => void;
    refresh: () => Promise<void>;
};

type Settled = {
    book: string;
    request: string;
    summaries: unknown;
    listings: ActiveListing[] | null;
    error: string | null;
};

export function useOrderBook(item: ItemRef, rarityId: string): OrderBookState {
    const { type, id } = item;
    const [attempt, setAttempt] = useState(0);
    const [settled, setSettled] = useState<Settled | null>(null);
    const summaries = useStore(marketStore, (state) => state.summaries);
    const book = `${type}:${id}:${rarityId}`;
    const request = `${book}:${attempt}`;

    const load = useCallback(() => fetchOrderBook({ type, id }, rarityId), [type, id, rarityId]);

    useEffect(() => {
        let isLatestRequest = true;

        load()
            .then((listings) => {
                if (isLatestRequest) setSettled({ book, request, summaries, listings, error: null });
            })
            .catch((requestError) => {
                if (isLatestRequest) setSettled((previous) => ({ book, request, summaries, listings: previous?.book === book ? previous.listings : null, error: errorMessage(requestError) }));
            });

        return () => {
            isLatestRequest = false;
        };
    }, [load, book, request, summaries]);

    const refresh = useCallback(async () => {
        const listings = await load();
        setSettled({ book, request, summaries, listings, error: null });
    }, [load, book, request, summaries]);

    const isCurrent = settled?.request === request && settled.summaries === summaries;

    return {
        listings: settled?.listings ?? null,
        current: settled?.book === book && settled.listings !== null,
        error: isCurrent ? settled.error : null,
        retry: () => setAttempt((n) => n + 1),
        refresh,
    };
}
