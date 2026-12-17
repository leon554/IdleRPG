import { useEffect, useState } from "react";

const secondsUntil = (targetMs: number) => Math.max(0, Math.ceil((targetMs - Date.now()) / 1000));

export function useCountdown(targetMs: number) {
    const [seconds, setSeconds] = useState(() => secondsUntil(targetMs));

    useEffect(() => {
        const tick = () => {
            const remaining = secondsUntil(targetMs);
            setSeconds(remaining);
            return remaining;
        };

        if (tick() === 0) return;

        const id = setInterval(() => {
            if (tick() === 0) clearInterval(id);
        }, 1000);

        return () => clearInterval(id);
    }, [targetMs]);

    return seconds;
}
