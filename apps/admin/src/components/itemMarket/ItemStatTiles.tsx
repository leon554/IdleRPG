import type { ItemMarketSummary } from "@idlerpg/shared";
import { formatNumber, formatPrice } from "../../lib/format";
import { StatTile } from "../ui/StatTile";

export function ItemStatTiles({ summary }: { summary: ItemMarketSummary }) {
    return (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-6">
            <StatTile label="Trades" value={formatNumber(summary.trades)} hint={`${summary.activeDays} active days`} />
            <StatTile label="Items traded" value={formatNumber(summary.itemsTraded)} />
            <StatTile label="Gold traded" value={formatNumber(summary.goldTraded)} />
            <StatTile label="Avg price" value={formatPrice(summary.avgUnitPrice)} hint="volume-weighted" />
            <StatTile label="Lowest" value={formatNumber(summary.minUnitPrice)} />
            <StatTile label="Highest" value={formatNumber(summary.maxUnitPrice)} />
        </div>
    );
}
