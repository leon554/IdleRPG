import { useEffect, useMemo, useState } from "react";
import { ScrollView, Text, View } from "react-native";
import type { EquippedSlot } from "@idlerpg/shared";
import { Card } from "@/components/primitives/Card";
import { toast } from "@/components/primitives/Toast";
import { useStore } from "@/lib/store";
import { errorMessage } from "@/lib/api-service-layer/errors";
import { equipmentStore, loadEquipment } from "@/stores/equipment";
import { statsStore } from "@/stores/stats";
import { taskStore } from "@/stores/task";
import { StatList } from "./StatList";
import { ItemIcon } from "../item/ItemIcon";
import { SlotPickerModal } from "./SlotPickerModal";
import { InfoButton } from '@/components/primitives/InfoButton'
import { EffectStatLine } from '../effects/EffectStatLine'
import { useCategoryEffects } from '../effects/useCategoryEffects'

export function EquipmentTab({ categoryId }: { categoryId: string }) {
    const allSlots = useStore(equipmentStore, (s) => s.slots);
    const status = useStore(equipmentStore, (s) => s.status);
    const stats = useStore(statsStore, (s) => s.stats[categoryId]);
    const locked = useStore(taskStore, (s) => s.activeTask?.categoryId === categoryId);
    const effects = useCategoryEffects(categoryId);
    const [pickerSlotId, setPickerSlotId] = useState<string | null>(null);

    const slots = useMemo(() => allSlots.filter((s) => s.slot.categoryId === categoryId), [allSlots, categoryId]);
    const pickerSlot = slots.find((s) => s.slot.id === pickerSlotId) ?? null;

    useEffect(() => {
        if (status === "idle") loadEquipment().catch((error) => toast.error(errorMessage(error)));
    }, [status]);

    return (
        <ScrollView className="flex-1" contentContainerClassName="gap-2 pb-4" showsVerticalScrollIndicator={false}>
            {stats && (
                <Card className="gap-2 p-3">
                    <View className="flex-row items-center justify-between gap-2">
                        <View className="flex-row items-center gap-1.5">
                            <Text className="text-textPrimary font-medium text-sm">Total stats</Text>
                            <InfoButton topic="equipment" size={14} />
                        </View>
                        <StatList stats={stats} />
                    </View>
                    <View className="h-px bg-border" />
                    <View className="flex-row items-center justify-between gap-2">
                        <View className="flex-row items-center gap-1.5">
                            <Text className="text-textPrimary font-medium text-sm">Effects</Text>
                            <InfoButton topic="effects" size={14} />
                        </View>
                        {effects.length > 0
                            ? <EffectStatLine effects={effects} />
                            : <Text className="shrink text-right text-textMuted text-xs">None yet. Equip a ring to gain one.</Text>}
                    </View>
                </Card>
            )}

            <View className="flex-row flex-wrap -m-1">
                {slots.map((slot) => (
                    <View key={slot.slot.id} className="w-1/2 p-1">
                        <SlotRow
                            slot={slot}
                            disabled={locked}
                            onPress={() => locked ? toast.warning("You can't change gear while a task is running.") : setPickerSlotId(slot.slot.id)}
                        />
                    </View>
                ))}
            </View>

            {status === "ready" && slots.length === 0 && (
                <Text className="text-textMuted text-xs text-center">This category has no gear slots.</Text>
            )}

            {pickerSlot && <SlotPickerModal equippedSlot={pickerSlot} onClose={() => setPickerSlotId(null)} />}
        </ScrollView>
    );
}

function SlotRow({ slot, disabled, onPress }: { slot: EquippedSlot; disabled: boolean; onPress: () => void }) {
    const { equipped } = slot;
    return (
        <Card className={`gap-3 flex-row ${equipped ? "items-center" : "items-center"} ${disabled ? "opacity-60" : ""}`} style={{ padding: 10, height: 70 }} onPress={onPress}>
            {equipped ? (
                <ItemIcon item={{ type: "equipment", id: equipped.equipment.id}} rarity={equipped.rarity} size={52} />
            ) : (
                <View className="border h-[52px] rounded-md w-[52px] text-center flex  justify-center items-center border-border">
                    <Text className="text-xs text-textMuted">
                        Empty
                    </Text>
                </View>
            )}
            <View className="flex-1">
                <Text className="text-textSecondary" numberOfLines={1}>{equipped ? equipped.equipment.name : slot.slot.name}</Text>
                {equipped && <Text className="text-textMuted text-xs">Lv {equipped.equipment.levelRequirement}</Text>}
            </View>
        </Card>
    );
}
