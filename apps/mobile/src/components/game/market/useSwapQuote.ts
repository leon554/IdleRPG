import { useMemo } from "react";
import { swapAmountRange, type ActiveListing, type OrderType, type SwapAmountRange, type SwapOrder } from "@idlerpg/shared";
import { useAuth } from "@/providers/AuthProvider";
import { useOrderBook } from "./useOrderBook";

type SwapOrders = { bids: SwapOrder[]; asks: SwapOrder[] };

type SwapQuoteState = {
    orders: SwapOrders | null;
    range: SwapAmountRange | null;
    loading: boolean;
    error: string | null;
    retry: () => void;
};

const ordersOf = (listings: ActiveListing[], side: OrderType, userId: string | undefined): SwapOrder[] =>
    listings
        .filter((l) => l.orderType === side && l.userId !== userId)
        .map(({ id, unitPrice, quantity }) => ({ id, unitPrice, quantity }));

type SwapQuoteArgs = {
    resourceId: string;
    fromRarityId: string;
    toRarityId: string | null;
    owned: number;
};

export function useSwapQuote({ resourceId, fromRarityId, toRarityId, owned }: SwapQuoteArgs): SwapQuoteState {
    const userId = useAuth().user?.id;
    const source = useOrderBook({ type: "resource", id: resourceId }, fromRarityId);
    const target = useOrderBook({ type: "resource", id: resourceId }, toRarityId ?? fromRarityId);
    const bids = source.current ? source.listings : null;
    const asks = target.current ? target.listings : null;

    const orders = useMemo((): SwapOrders | null => {
        if (!toRarityId || !bids || !asks) return null;
        return { bids: ordersOf(bids, "buy", userId), asks: ordersOf(asks, "sell", userId) };
    }, [toRarityId, bids, asks, userId]);

    const range = useMemo(() => (orders ? swapAmountRange({ ...orders, owned }) : null), [orders, owned]);

    return {
        orders,
        range,
        loading: !!toRarityId && !orders,
        error: source.error ?? target.error,
        retry: () => {
            source.retry();
            target.retry();
        },
    };
}
