import { useMemo } from "react";
import { consolidateDuplicateEffects, equipmentEffect, type EffectStrength } from "@idlerpg/shared";
import { useNow } from "@/hooks/useNow";
import { useStore } from "@/lib/store";
import { equipmentStore } from "@/stores/equipment";
import { globalEffectsStore, isGlobalEffectActive } from "@/stores/globalEffects";

const REFRESH_MS = 30_000;

export function useCategoryEffects(categoryId: string): EffectStrength[] {
    const slots = useStore(equipmentStore, (s) => s.slots);
    const globals = useStore(globalEffectsStore, (s) => s.effects);
    const now = useNow(REFRESH_MS);

    return useMemo(() => {
        const fromGear = slots.flatMap(({ slot, equipped }) =>
            slot.categoryId === categoryId && equipped ? equipmentEffect(equipped.equipment.id, equipped.rarity.id) ?? [] : []);
        const fromGlobals = globals
            .filter((global) => (global.categoryId === null || global.categoryId === categoryId) && isGlobalEffectActive(global, now))
            .map((global) => global.effect);
        return consolidateDuplicateEffects([...fromGear, ...fromGlobals]);
    }, [slots, globals, categoryId, now]);
}
