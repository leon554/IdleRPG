import { useEffect } from "react";
import { useStore } from "@/lib/store";
import { globalEffectsStore } from "@/stores/globalEffects";
import { refresh } from "@/stores/refresh";

const START_GRACE_MS = 2_000;
const MAX_TIMEOUT_MS = 2 ** 31 - 1;

export function useGlobalEffectStarts(enabled: boolean) {
    const effects = useStore(globalEffectsStore, (s) => s.effects);

    useEffect(() => {
        if (!enabled) return;
        const now = Date.now();
        const upcoming = effects.map((effect) => Date.parse(effect.startsAt)).filter((startsAt) => startsAt > now);
        if (upcoming.length === 0) return;

        const delay = Math.min(Math.min(...upcoming) - now + START_GRACE_MS, MAX_TIMEOUT_MS);
        const timer = setTimeout(() => {
            refresh("notifications", "globalEffects").catch(() => {});
        }, delay);
        return () => clearTimeout(timer);
    }, [enabled, effects]);
}
