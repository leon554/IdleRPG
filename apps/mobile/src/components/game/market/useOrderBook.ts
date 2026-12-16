import { useEffect, useState } from "react";
import type { ActiveListing } from "@idlerpg/shared";
import { fetchOrderBook, marketStore } from "@/stores/market";
import { useStore } from "@/lib/store";
import { errorMessage } from "@/lib/api-service-layer/errors";
import type { ItemRef } from "@/util/items";

type OrderBookState = {
    listings: ActiveListing[] | null;
    error: string | null;
    retry: () => void;
};

type Settled = {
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
    const request = `${type}:${id}:${rarityId}:${attempt}`;

    useEffect(() => {
        let isLatestRequest = true;

        fetchOrderBook({ type, id }, rarityId)
            .then((listings) => {
                if (isLatestRequest) setSettled({ request, summaries, listings, error: null });
            })
            .catch((requestError) => {
                if (isLatestRequest) setSettled((previous) => ({ request, summaries, listings: previous?.listings ?? null, error: errorMessage(requestError) }));
            });

        return () => {
            isLatestRequest = false;
        };
    }, [type, id, rarityId, request, summaries]);

    const isCurrent = settled?.request === request && settled.summaries === summaries;

    return {
        listings: settled?.listings ?? null,
        error: isCurrent ? settled.error : null,
        retry: () => setAttempt((n) => n + 1),
    };
}
