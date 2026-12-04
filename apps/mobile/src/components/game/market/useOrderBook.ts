import { useEffect, useState } from "react";
import type { ActiveListing } from "@idlerpg/shared";
import { fetchOrderBook, marketStore } from "@/stores/market";
import { useStore } from "@/lib/store";
import { errorMessage } from "@/lib/api-service-layer/errors";
import type { ItemRef } from "../item/itemImages";

type OrderBookState = {
    listings: ActiveListing[] | null;
    error: string | null;
    retry: () => void;
};

export function useOrderBook(item: ItemRef, rarityId: string): OrderBookState {
    const [listings, setListings] = useState<ActiveListing[] | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [attempt, setAttempt] = useState(0);
    const summaries = useStore(marketStore, (state) => state.summaries);

    useEffect(() => {
        let isLatestRequest = true;
        setError(null);

        fetchOrderBook(item, rarityId)
            .then((result) => {
                if (isLatestRequest) setListings(result);
            })
            .catch((requestError) => {
                if (isLatestRequest) setError(errorMessage(requestError));
            });

        return () => {
            isLatestRequest = false;
        };
    }, [item.type, item.id, rarityId, summaries, attempt]);

    return { listings, error, retry: () => setAttempt((n) => n + 1) };
}
