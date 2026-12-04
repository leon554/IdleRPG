import { createStore } from "@/lib/store";
import { request } from "@/lib/api-service-layer/util";
import type { ActiveListing, CreateListingResult, MarketOrder, PriceHistory, PriceRange } from "@idlerpg/shared";
import type { ItemRef } from "@/components/game/item/itemImages";
import { refresh } from "./refresh";

type MarketState = {
    listings: ActiveListing[];
    status: "idle" | "loading" | "ready" | "error";
    creating: boolean;  
};

export const marketStore = createStore<MarketState>({ listings: [], status: "idle", creating: false });

const parseDates = (listing: ActiveListing): ActiveListing => ({
    ...listing,
    listedAt: new Date(listing.listedAt),
    expiresAt: new Date(listing.expiresAt),
});

export const loadListings = async () => {
    if (marketStore.getState().status !== "ready") marketStore.setState({ status: "loading" });
    try {
        const listings = await request<ActiveListing[]>("/gamedata/market/listings");
        marketStore.setState({ listings: listings.map(parseDates), status: "ready" });
    } catch (error) {
        marketStore.setState({ status: "error" });
        throw error;
    }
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

export const fetchPriceHistory = (item: ItemRef, rarityId: string, range: PriceRange) => {
    const params = new URLSearchParams({
        [item.type === "resource" ? "resourceId" : "equipmentId"]: item.id,
        rarityId,
        range,
    });
    return request<PriceHistory>(`/gamedata/market/history?${params}`);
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