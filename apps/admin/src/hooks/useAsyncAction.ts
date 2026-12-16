import { useCallback, useState } from "react";
import { errorMessage } from "../api/errorMessage";

export function useAsyncAction<Args extends unknown[], Result>(action: (...args: Args) => Promise<Result>) {
    const [isPending, setIsPending] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const run = useCallback(
        async (...args: Args): Promise<Result | undefined> => {
            setIsPending(true);
            setError(null);
            try {
                return await action(...args);
            } catch (caught) {
                setError(errorMessage(caught));
                return undefined;
            } finally {
                setIsPending(false);
            }
        },
        [action],
    );

    return { run, isPending, error };
}
