import { fetchRecentTrades } from "@/stores/market";
import { ItemRef } from "@/util/items";
import { RecentTrades } from "@idlerpg/shared";
import { useCallback, useEffect, useState } from "react";

type Settled = {
    request: string;
    trades: RecentTrades[];
};

export default function useRecentTrades(item: ItemRef, rarityId: string) {
    const { type, id } = item;
    const [settled, setSettled] = useState<Settled | null>(null);
    const request = `${type}:${id}:${rarityId}`;

    const load = useCallback(() => fetchRecentTrades({ type, id }, rarityId), [type, id, rarityId]);

    useEffect(() => {
        let isLatestRequest = true;

        load()
            .then((trades) => {
                if (isLatestRequest) setSettled({ request, trades });
            })
            .catch(() => {
                if (isLatestRequest) setSettled({ request, trades: [] });
            });

        return () => {
            isLatestRequest = false;
        };
    }, [load, request]);

    const refresh = useCallback(async () => {
        setSettled({ request, trades: await load() });
    }, [load, request]);

    return {
        trades: settled?.trades ?? [],
        loading: settled?.request !== request,
        refresh,
    };
}
