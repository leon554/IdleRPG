import { useEconomyOverview } from "../hooks/useEconomyOverview";
import { useRangeParam } from "../hooks/useRangeParam";
import { formatAgo } from "../lib/format";
import { RangePicker } from "../components/charts/RangePicker";
import { EconomyOverviewView } from "../components/economy/EconomyOverviewView";
import { TopItemsCard } from "../components/economy/TopItemsCard";
import { PageHeader } from "../components/ui/PageHeader";
import { QueryBoundary } from "../components/ui/QueryBoundary";

export function EconomyPage() {
    const [days, setDays] = useRangeParam();
    const { data, error } = useEconomyOverview(days);

    return (
        <div className="flex flex-col gap-4">
            <PageHeader
                title="Economy"
                subtitle={`Daily totals in UTC · updated ${formatAgo(data?.lastAggregatedAt ?? null)}`}
                actions={<RangePicker value={days} onChange={setDays} />}
            />
            <QueryBoundary data={data} error={error}>
                {(overview) => <EconomyOverviewView overview={overview} />}
            </QueryBoundary>
            <TopItemsCard days={days} />
        </div>
    );
}
