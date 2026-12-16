import { useParams } from "react-router";
import { useItemMarketDetail } from "../hooks/useItemMarketDetail";
import { useRangeParam } from "../hooks/useRangeParam";
import { formatItemName } from "../lib/format";
import { RangePicker } from "../components/charts/RangePicker";
import { ItemMarketView } from "../components/itemMarket/ItemMarketView";
import { BackLink } from "../components/ui/BackLink";
import { PageHeader } from "../components/ui/PageHeader";
import { QueryBoundary } from "../components/ui/QueryBoundary";

export function ItemMarketPage() {
    const { itemKind = "", itemId = "", rarityId = "" } = useParams();
    const [days, setDays] = useRangeParam();
    const { data, error } = useItemMarketDetail(days, { kind: itemKind, id: itemId, rarityId });

    return (
        <div className="flex flex-col gap-4">
            <BackLink to={`/economy?days=${days}`} label="Economy" />
            <PageHeader
                title={data ? formatItemName(data.item) : "Item market"}
                subtitle={data ? `${data.item.kind} · daily totals in UTC` : undefined}
                actions={<RangePicker value={days} onChange={setDays} />}
            />
            <QueryBoundary data={data} error={error}>
                {(detail) => <ItemMarketView detail={detail} />}
            </QueryBoundary>
        </div>
    );
}
