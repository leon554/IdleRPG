import type { EconomyOverview } from "@idlerpg/shared";
import { formatCompact, formatNumber, formatPrice } from "../../lib/format";
import { StatTile } from "../ui/StatTile";

const formatNet = (net: number) => `${net >= 0 ? "+" : "−"}${formatCompact(Math.abs(net))}`;

type EconomyStatTilesProps = {
    totals: EconomyOverview["totals"];
    snapshot: EconomyOverview["latestSnapshot"];
};

export function EconomyStatTiles({ totals, snapshot }: EconomyStatTilesProps) {
    const { market } = totals;

    return (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            <StatTile label="Gold created" value={formatCompact(totals.created)} hint={formatNumber(totals.created)} />
            <StatTile label="Gold sunk" value={formatCompact(totals.sunk)} hint={formatNumber(totals.sunk)} />
            <StatTile label="Net change" value={formatNet(totals.net)} hint="created − sunk" />
            <StatTile
                label="Gold supply"
                value={snapshot ? formatCompact(snapshot.totalGold) : "—"}
                hint={snapshot ? `${formatNumber(snapshot.playersWithGold)} players hold gold` : "no snapshot yet"}
            />
            <StatTile label="Gold traded" value={formatCompact(market.goldTraded)} hint={formatNumber(market.goldTraded)} />
            <StatTile label="Items traded" value={formatCompact(market.itemsTraded)} hint={formatNumber(market.itemsTraded)} />
            <StatTile label="Trades" value={formatNumber(market.trades)} />
            <StatTile label="Avg unit price" value={formatPrice(market.avgUnitPrice)} hint="all items combined, mix-dependent" />
        </div>
    );
}
