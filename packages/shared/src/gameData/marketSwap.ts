export const SWAP_FEE = 0.01;
export const SWAP_MAX_ORDERS = 100;
export const swapFee = (gold: number): number => Math.ceil(gold * SWAP_FEE);

export type SwapOrder = { id: string; unitPrice: number; quantity: number };
export type SwapFill = { listingId: string; units: number; unitPrice: number };

export type SwapRoute =
    | { ok: true; sellFills: SwapFill[]; buyFills: SwapFill[]; gross: number; fee: number; output: number; goldLeft: number }
    | { ok: false; reason: "not_enough_buyers" | "not_enough_sellers" };

const fill = (order: SwapOrder, units: number): SwapFill => ({ listingId: order.id, units, unitPrice: order.unitPrice });
const sumUnits = (fills: SwapFill[]) => fills.reduce((total, f) => total + f.units, 0);
const sumGold = (fills: SwapFill[]) => fills.reduce((total, f) => total + f.units * f.unitPrice, 0);
const bestBids = (bids: SwapOrder[]) => [...bids].sort((a, b) => b.unitPrice - a.unitPrice).slice(0, SWAP_MAX_ORDERS);
const bestAsks = (asks: SwapOrder[]) => [...asks].sort((a, b) => a.unitPrice - b.unitPrice).slice(0, SWAP_MAX_ORDERS);

function sellInto(bids: SwapOrder[], amount: number): SwapFill[] | null {
    const fills: SwapFill[] = [];
    let remaining = amount;
    for (const bid of bestBids(bids)) {
        if (remaining === 0) break;
        const units = Math.min(remaining, bid.quantity);
        fills.push(fill(bid, units));
        remaining -= units;
    }
    return remaining === 0 ? fills : null;
}

function buyFrom(asks: SwapOrder[], budget: number): SwapFill[] {
    const fills: SwapFill[] = [];
    let gold = budget;
    for (const ask of bestAsks(asks)) {
        const units = Math.min(ask.quantity, Math.floor(gold / ask.unitPrice));
        if (units === 0) break;
        fills.push(fill(ask, units));
        gold -= units * ask.unitPrice;
    }
    return fills;
}

export function routeSwap({ bids, asks, amount }: { bids: SwapOrder[]; asks: SwapOrder[]; amount: number }): SwapRoute {
    const sellFills = sellInto(bids, amount);
    if (!sellFills) return { ok: false, reason: "not_enough_buyers" };

    const gross = sumGold(sellFills);
    const fee = swapFee(gross);
    const buyFills = buyFrom(asks, gross - fee);
    const output = sumUnits(buyFills);
    if (output === 0) return { ok: false, reason: "not_enough_sellers" };

    return { ok: true, sellFills, buyFills, gross, fee, output, goldLeft: gross - fee - sumGold(buyFills) };
}

export type SwapAmountRange = { min: number; max: number };

function firstAmount(low: number, high: number, passes: (amount: number) => boolean): number {
    while (low < high) {
        const mid = Math.floor((low + high) / 2);
        if (passes(mid)) high = mid;
        else low = mid + 1;
    }
    return low;
}

export function swapAmountRange({ bids, asks, owned }: { bids: SwapOrder[]; asks: SwapOrder[]; owned: number }): SwapAmountRange | null {
    const sellable = Math.min(owned, bestBids(bids).reduce((total, b) => total + b.quantity, 0));
    if (sellable < 1) return null;

    const outputOf = (amount: number) => {
        const route = routeSwap({ bids, asks, amount });
        return route.ok ? route.output : 0;
    };
    const most = outputOf(sellable);
    if (most === 0) return null;

    return {
        min: firstAmount(1, sellable, (amount) => outputOf(amount) > 0),
        max: firstAmount(1, sellable, (amount) => outputOf(amount) === most),
    };
}
