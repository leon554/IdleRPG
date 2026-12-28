import { createStore } from "@/lib/store";
import { request } from "@/lib/api-service-layer/util";
import type { ActiveListing, CreateListingResult, ItemFilters, MarketOrder, MarketStats, MarketSummary, MarketSwapRequest, MarketSwapResult, PlayerTradePage, PriceHistory, PriceRange, RecentTrades, Trade } from "@idlerpg/shared";
import type { ItemRef } from "@/util/items";
import { refresh } from "./refresh";

type MarketState = {
    summaries: MarketSummary[];
    myListings: ActiveListing[];
    offers: ActiveListing[];
    marketStats: MarketStats | null,
    status: "idle" | "loading" | "ready" | "error";
    creating: boolean;  
};

export const marketStore = createStore<MarketState>({ 
    summaries: [], 
    myListings: [], 
    offers: [],
    marketStats: null,
    status: "idle", creating: false });

const parseDates = (listing: ActiveListing): ActiveListing => ({
    ...listing,
    listedAt: new Date(listing.listedAt),
    expiresAt: new Date(listing.expiresAt),
});

const itemParams = (item: ItemRef, rarityId: string) => ({
    [item.type === "resource" ? "resourceId" : "equipmentId"]: item.id,
    rarityId,
});

const loadListings = async () => {
    if (marketStore.getState().status !== "ready") marketStore.setState({ status: "loading" });
    try {
        const [summaries, myListings, offers] = await Promise.all([
            request<MarketSummary[]>("/gamedata/market/summary"),
            request<ActiveListing[]>("/gamedata/market/my-listings"),
            request<ActiveListing[]>("/gamedata/market/offers"),
        ]);
        marketStore.setState({ summaries, myListings: myListings.map(parseDates), offers: offers.map(parseDates), status: "ready" });
    } catch (error) {
        marketStore.setState({ status: "error" });
        throw error;
    }
};

const loadMarketStats = async () => {
    const marketStats = await request<MarketStats>("/gamedata/market/stats").catch(() => null);
    if (marketStats) marketStore.setState({ marketStats });
};

export const loadMarket = async () => {
    await Promise.all([loadListings(), loadMarketStats()]);
};

export const createListing = async (order: MarketOrder): Promise<CreateListingResult> => {
    marketStore.setState({ creating: true });
    try {
        const result = await request<CreateListingResult>("/gamedata/market/listings", { method: "POST", body: JSON.stringify(order) });
        await refresh("inventory", "market");
        return result;
    } finally {
        marketStore.setState({ creating: false });
    }
};

export const cancelListing = async (listingId: string) => {
    marketStore.setState({ status: "loading" });
    try {
        await request("/gamedata/market/listings", { method: "DELETE", body: JSON.stringify({listingId: listingId}) });
        await refresh("inventory", "market");
    } finally {
        marketStore.setState({ status: "ready" });
    }
};

export const fetchOrderBook = async (item: ItemRef, rarityId: string) => {
    const params = new URLSearchParams(itemParams(item, rarityId));
    const listings = await request<ActiveListing[]>(`/gamedata/market/book?${params}`);
    return listings.map(parseDates);
};

export const fetchPriceHistory = (item: ItemRef, rarityId: string, range: PriceRange) => {
    const params = new URLSearchParams({ ...itemParams(item, rarityId), range });
    return request<PriceHistory>(`/gamedata/market/history?${params}`);
};

export const fetchRecentTrades = (item: ItemRef, rarityId: string) => {
    const params = new URLSearchParams({ ...itemParams(item, rarityId) });
    return request<RecentTrades[]>(`/gamedata/market/recent-trades?${params}`);
};

export const fetchPlayerTrades = async ({ search, kinds, skills }: ItemFilters, cursor?: string): Promise<PlayerTradePage> => {
    const params = new URLSearchParams({
        ...(search && { search }),
        ...(kinds.length > 0 && { kinds: kinds.join(",") }),
        ...(skills.length > 0 && { skills: skills.join(",") }),
        ...(cursor && { cursor }),
    });
    const page = await request<PlayerTradePage>(`/gamedata/market/my-trades?${params}`);
    return { ...page, trades: page.trades.map((trade) => ({ ...trade, tradedAt: new Date(trade.tradedAt) })) };
};

export const fillListing =async (listingId: string, amount: number) => {
    marketStore.setState({ status: "loading" });
    try {
        await request("/gamedata/market/listings/fill", { method: "POST", body: JSON.stringify({listingId: listingId, amount}) });
        await refresh("inventory", "market");
    } finally {
        marketStore.setState({ status: "ready" });
    }
};

export const swapItems = async (swap: MarketSwapRequest): Promise<MarketSwapResult> => {
    marketStore.setState({ status: "loading" });
    try {
        const result = await request<MarketSwapResult>("/gamedata/market/swap", { method: "POST", body: JSON.stringify(swap) });
        await refresh("inventory", "market");
        return result;
    } finally {
        marketStore.setState({ status: "ready" });
    }
};
