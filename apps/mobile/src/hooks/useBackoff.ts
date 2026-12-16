import { useRef } from "react";
import { createBackoff, type Backoff, type BackoffOptions } from "@/lib/backoff";

export function useBackoff(options: BackoffOptions): Backoff {
    const backoff = useRef<Backoff | null>(null);
    if (backoff.current === null) backoff.current = createBackoff(options);
    return backoff.current;
}
