import { useEffect, useState } from "react";
import { useDebouncedValue } from "../hooks/useDebouncedValue";
import { usePlayerSearchParams } from "../hooks/usePlayerSearchParams";
import { usePlayers } from "../hooks/usePlayers";
import { formatNumber } from "../lib/format";
import { PlayersTable } from "../components/players/PlayersTable";
import { Card } from "../components/ui/Card";
import { EmptyState } from "../components/ui/EmptyState";
import { ErrorText } from "../components/ui/ErrorText";
import { Pagination } from "../components/ui/Pagination";
import { SearchInput } from "../components/ui/SearchInput";

const SEARCH_DEBOUNCE_MS = 300;

export function PlayersPage() {
    const { search, page, setSearch, setPage } = usePlayerSearchParams();
    const [input, setInput] = useState(search);
    const debouncedInput = useDebouncedValue(input.trim(), SEARCH_DEBOUNCE_MS);
    const { data, error, isLoading } = usePlayers(search, page);

    useEffect(() => {
        if (debouncedInput !== search) setSearch(debouncedInput);
    }, [debouncedInput, search, setSearch]);

    return (
        <Card title="Players" actions={data && <span className="text-xs text-textMuted">{formatNumber(data.total)} total</span>}>
            <SearchInput value={input} onChange={setInput} placeholder="Search by username or email" autoFocus />
            {error && <ErrorText>{error}</ErrorText>}
            {data && data.users.length === 0 && <EmptyState>No players match.</EmptyState>}
            {data && data.users.length > 0 && <PlayersTable players={data.users} />}
            {data && data.total > 0 && (
                <Pagination page={page} pageSize={data.pageSize} total={data.total} isLoading={isLoading} onPageChange={setPage} />
            )}
        </Card>
    );
}
