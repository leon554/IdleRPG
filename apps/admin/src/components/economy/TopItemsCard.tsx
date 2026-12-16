import { useState } from "react";
import { ITEM_MARKET_LIMIT, type EconomyRangeDays, type ItemMarketSort } from "@idlerpg/shared";
import { useDebouncedValue } from "../../hooks/useDebouncedValue";
import { useItemMarketList } from "../../hooks/useItemMarketList";
import { ITEM_MARKET_SORT_LABELS } from "../../lib/itemMarketSorts";
import { Card } from "../ui/Card";
import { EmptyState } from "../ui/EmptyState";
import { ErrorText } from "../ui/ErrorText";
import { SearchInput } from "../ui/SearchInput";
import { TopItemsTable } from "./TopItemsTable";

const SEARCH_DEBOUNCE_MS = 300;

export function TopItemsCard({ days }: { days: EconomyRangeDays }) {
    const [sort, setSort] = useState<ItemMarketSort>("goldTraded");
    const [input, setInput] = useState("");
    const search = useDebouncedValue(input.trim(), SEARCH_DEBOUNCE_MS);
    const { data, error } = useItemMarketList(days, sort, search);
    const caption = `top ${ITEM_MARKET_LIMIT} by ${ITEM_MARKET_SORT_LABELS[sort].toLowerCase()}`;

    return (
        <Card title="Top items" actions={<span className="text-xs text-textMuted">{caption}</span>}>
            <SearchInput value={input} onChange={setInput} placeholder="Search items" />
            {error && <ErrorText>{error}</ErrorText>}
            {data && data.items.length === 0 && <EmptyState>No trades match.</EmptyState>}
            {data && data.items.length > 0 && <TopItemsTable items={data.items} days={days} sort={sort} onSort={setSort} />}
        </Card>
    );
}
