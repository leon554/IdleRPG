import { useMemo, useState } from "react";
import { Text, View } from "react-native";
import { EQUIPMENT, RARITY_LIST, RECIPES, equipmentEffect, equipmentForSlot, type CategoryId, type EquipmentId, type Slot } from "@idlerpg/shared";
import { Collapsible, ExpandChevron, useExpandProgress } from "@/components/primitives/Collapsible";
import { haptics } from "@/lib/haptics";
import { useStore } from "@/lib/store";
import { inventoryStore } from "@/stores/inventory";
import { progressStore } from "@/stores/progress";
import { GameDataUtil } from "@/util/game-data-util";
import { RarityStatRows } from "../inventory/EquipmentRarityStats";
import { EquipmentRow } from "./EquipmentRow";
import { GearSummary } from "./GearSummary";

const CRAFTED_IN = new Map<string, CategoryId>(
    Object.values(RECIPES).flatMap((recipe) => ("equipment" in recipe.output ? [[recipe.output.equipment, recipe.category]] : [])),
);

const baseGear = (id: EquipmentId) => {
    const stats = EQUIPMENT[id].stats;
    const rarity = RARITY_LIST.find((r) => stats[r.id]);
    return rarity ? { stats: stats[rarity.id]!, effect: equipmentEffect(id, rarity.id) } : null;
};

export function SlotCatalogue({ slot }: { slot: Slot }) {
    const stacks = useStore(inventoryStore, (s) => s.inventory?.equipment);
    const level = useStore(progressStore, (p) => p.progress[slot.categoryId]?.level) ?? 1;
    const [expandedId, setExpandedId] = useState<EquipmentId | null>(null);

    const items = useMemo(() => equipmentForSlot(slot), [slot]);

    const ownedById = useMemo(() => {
        const owned = new Map<string, Map<string, number>>();
        for (const stack of stacks ?? []) {
            const byRarity = owned.get(stack.equipment.id) ?? new Map<string, number>();
            byRarity.set(stack.rarity.id, stack.quantity);
            owned.set(stack.equipment.id, byRarity);
        }
        return owned;
    }, [stacks]);

    const toggle = (id: EquipmentId) => {
        haptics.selection();
        setExpandedId((current) => (current === id ? null : id));
    };

    if (items.length === 0) {
        return <Text className="text-textMuted text-sm">No items fit this slot.</Text>;
    }

    return (
        <View className="gap-2">
            {items.map((id) => (
                <CatalogueRow
                    key={id}
                    id={id}
                    level={level}
                    ownedByRarity={ownedById.get(id)}
                    expanded={expandedId === id}
                    onPress={() => toggle(id)}
                />
            ))}
        </View>
    );
}

type CatalogueRowProps = {
    id: EquipmentId;
    level: number;
    ownedByRarity: ReadonlyMap<string, number> | undefined;
    expanded: boolean;
    onPress: () => void;
};

function CatalogueRow({ id, level, ownedByRarity, expanded, onPress }: CatalogueRowProps) {
    const def = EQUIPMENT[id];
    const progress = useExpandProgress(expanded);
    const gear = baseGear(id);
    const craftedIn = CRAFTED_IN.get(id);
    const ownedTotal = ownedByRarity ? [...ownedByRarity.values()].reduce((sum, n) => sum + n, 0) : 0;
    const tooLow = level < def.levelRequirement;

    return (
        <EquipmentRow
            equipmentId={id}
            name={def.name}
            meta={ownedTotal > 0 && (
                <Text className="text-success text-xs font-semibold">Owned ×{GameDataUtil.formatCompactNumber(ownedTotal)}</Text>
            )}
            detail={
                <View className="gap-1">
                    <Text className="text-xs text-textMuted">
                        <Text className={tooLow ? "text-danger" : "text-textSecondary"}>Lv {def.levelRequirement}</Text>
                        {craftedIn && <> · Crafted in {GameDataUtil.categoryName(craftedIn)}</>}
                    </Text>
                    {gear && <GearSummary {...gear} />}
                </View>
            }
            trailing={<ExpandChevron progress={progress} size={16} />}
            onPress={onPress}
        >
            <Collapsible progress={progress}>
                <View className="pt-2">
                    <RarityStatRows equipmentId={id} ownedByRarity={ownedByRarity ?? new Map()} />
                </View>
            </Collapsible>
        </EquipmentRow>
    );
}
