import { useCallback } from "react";
import { useSearchParams } from "react-router";

export function usePlayerSearchParams() {
    const [params, setParams] = useSearchParams();
    const search = params.get("search") ?? "";
    const page = Math.max(1, Number(params.get("page")) || 1);

    const setSearch = useCallback(
        (next: string) => setParams(next ? { search: next } : {}, { replace: true }),
        [setParams],
    );

    const setPage = useCallback(
        (next: number) => setParams({ ...(search ? { search } : {}), page: String(next) }),
        [setParams, search],
    );

    return { search, page, setSearch, setPage };
}
