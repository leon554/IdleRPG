import { useCallback, useState } from "react";
import { toast } from "@/components/primitives/Toast";
import { errorMessage } from "@/lib/api-service-layer/errors";

export function useRefresh(load: () => Promise<unknown>) {
    const [refreshing, setRefreshing] = useState(false);

    const onRefresh = useCallback(async () => {
        setRefreshing(true);
        try {
            await load();
        } catch (error) {
            toast.error(errorMessage(error));
        } finally {
            setRefreshing(false);
        }
    }, [load]);

    return { refreshing, onRefresh };
}
