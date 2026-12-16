import { useMemo } from "react";
import type { EconomyOverview } from "@idlerpg/shared";
import { DailyBarChart } from "../charts/DailyBarChart";
import { EconomyStatTiles } from "./EconomyStatTiles";
import { FlowBreakdownCard } from "./FlowBreakdownCard";
import { GoldFlowCard } from "./GoldFlowCard";
import { IntegrityCard } from "./IntegrityCard";
import { SupplyChart } from "./SupplyChart";

const NO_TRADES = "No trades in this range.";

export function EconomyOverviewView({ overview }: { overview: EconomyOverview }) {
    const { days, totals, latestSnapshot } = overview;
    const goldTraded = useMemo(() => days.map((day) => ({ date: day.date, value: day.market.goldTraded })), [days]);
    const trades = useMemo(() => days.map((day) => ({ date: day.date, value: day.market.trades })), [days]);

    return (
        <>
            <EconomyStatTiles totals={totals} snapshot={latestSnapshot} />
            <div className="grid gap-4 lg:grid-cols-[2fr_1fr]">
                <GoldFlowCard days={days} />
                <IntegrityCard snapshot={latestSnapshot} />
            </div>
            <div className="grid gap-4 lg:grid-cols-2">
                <DailyBarChart title="Gold traded per day" valueLabel="Gold traded" data={goldTraded} emptyText={NO_TRADES} />
                <DailyBarChart title="Trades per day" valueLabel="Trades" data={trades} emptyText={NO_TRADES} />
            </div>
            <SupplyChart days={days} />
            <FlowBreakdownCard flows={totals.flows} />
        </>
    );
}
