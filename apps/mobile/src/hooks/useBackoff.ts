import { useState } from "react";
import { createBackoff, type Backoff, type BackoffOptions } from "@/lib/backoff";

export function useBackoff(options: BackoffOptions): Backoff {
    const [backoff] = useState(() => createBackoff(options));
    return backoff;
}
