import { useCallback } from "react";
import { useSearchParams } from "react-router";
import { ECONOMY_RANGE_DAYS, type EconomyRangeDays } from "@idlerpg/shared";

const DEFAULT_RANGE: EconomyRangeDays = 30;

function parseRange(raw: string | null): EconomyRangeDays {
    const days = Number(raw);
    return ECONOMY_RANGE_DAYS.find((option) => option === days) ?? DEFAULT_RANGE;
}

export function useRangeParam() {
    const [params, setParams] = useSearchParams();
    const days = parseRange(params.get("days"));

    const setDays = useCallback(
        (next: EconomyRangeDays) =>
            setParams((previous) => {
                const updated = new URLSearchParams(previous);
                updated.set("days", String(next));
                return updated;
            }),
        [setParams],
    );

    return [days, setDays] as const;
}
