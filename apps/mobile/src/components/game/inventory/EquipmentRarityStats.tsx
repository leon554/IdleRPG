import { Text, View } from "react-native";
import { ModalScrollView } from "@/components/primitives/ModalScroll";
import { EQUIPMENT, RARITIES, equipmentEffect, type EquipmentStack, type EquipmentId, type RarityDef, type RarityId } from "@idlerpg/shared";
import { GearSummary } from "@/components/game/equipment/GearSummary";
import { GameDataUtil } from "@/util/game-data-util";
import { ItemIcon } from "../item/ItemIcon";

type RarityStatRowsProps = {
    equipmentId: EquipmentId;
    ownedByRarity: ReadonlyMap<string, number>;
};

export function RarityStatRows({ equipmentId, ownedByRarity }: RarityStatRowsProps) {
    const def = EQUIPMENT[equipmentId];

    const rows = (Object.entries(RARITIES) as [RarityId, RarityDef][])
        .map(([rarityId, rarity]) => ({ rarityId, rarity, stats: def?.stats[rarityId] }))
        .filter((row) => row.stats !== undefined);

    if (rows.length === 0) {
        return <Text className="text-textMuted text-xs text-center">No stats for this item.</Text>;
    }

    return (
        <View className="gap-2">
            {rows.map(({ rarityId, rarity, stats }) => {
                const owned = ownedByRarity.get(rarityId);
                return (
                    <View
                        key={rarityId}
                        className={`gap-1.5 rounded-md border border-border bg-surfaceRaised px-3 py-2.5 ${owned ? "" : "opacity-50"}`}
                    >
                        <View className="flex-row items-center gap-2">
                            <ItemIcon item={{ type: "equipment", id: equipmentId }} rarity={rarity} size={36} />
                            <View className="flex-1 gap-1.5">
                                <View className="flex-row">
                                    <Text className="text-textSecondary flex-1">{rarity.name}</Text>
                                    <Text className="text-textMuted text-xs">
                                        {owned ? `Owned ×${GameDataUtil.formatCompactNumber(owned)}` : "Not owned"}
                                    </Text>
                                </View>
                                <GearSummary stats={stats!} effect={equipmentEffect(equipmentId, rarityId)} />
                            </View>
                        </View>
                    </View>
                );
            })}
        </View>
    );
}

export function EquipmentRarityStats({ stacks }: { stacks: EquipmentStack[] }) {
    const ownedByRarity = new Map(stacks.map((s) => [s.rarity.id, s.quantity]));

    return (
        <ModalScrollView className="max-h-96" showsVerticalScrollIndicator={false}>
            <RarityStatRows equipmentId={stacks[0].equipment.id as EquipmentId} ownedByRarity={ownedByRarity} />
        </ModalScrollView>
    );
}
