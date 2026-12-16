import { useCallback, useEffect, useState } from "react";
import { apiGet } from "../api/client";
import { errorMessage } from "../api/errorMessage";

type QueryResult<T> = {
    key: string | null;
    data: T | null;
    error: string | null;
};

export function useApiQuery<T>(path: string | null) {
    const [reloadCount, setReloadCount] = useState(0);
    const key = path === null ? null : `${reloadCount}:${path}`;
    const [result, setResult] = useState<QueryResult<T>>({ key: null, data: null, error: null });

    useEffect(() => {
        if (path === null) return;
        const controller = new AbortController();
        apiGet<T>(path, controller.signal)
            .then((data) => setResult({ key, data, error: null }))
            .catch((error) => {
                if (controller.signal.aborted) return;
                setResult((previous) => ({ key, data: previous.data, error: errorMessage(error) }));
            });
        return () => controller.abort();
    }, [path, key]);

    const reload = useCallback(() => setReloadCount((count) => count + 1), []);
    const setData = useCallback((data: T) => setResult({ key, data, error: null }), [key]);

    return {
        data: result.data,
        error: result.error,
        isLoading: key !== null && result.key !== key,
        reload,
        setData,
    };
}
