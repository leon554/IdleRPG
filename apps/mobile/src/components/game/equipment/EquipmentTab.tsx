import { useEffect, useMemo, useState } from "react";
import { ScrollView, Text, View } from "react-native";
import { Card } from "@/components/primitives/Card";
import { CardHeader } from "@/components/primitives/CardHeader";
import { toast } from "@/components/primitives/Toast";
import { useStore } from "@/lib/store";
import { errorMessage } from "@/lib/api-service-layer/errors";
import { equipmentStore, loadEquipment } from "@/stores/equipment";
import { statsStore } from "@/stores/stats";
import { taskStore } from "@/stores/task";
import { StatList } from "./StatList";
import { SlotPickerModal } from "./SlotPickerModal";
import { SlotRow } from "./SlotRow";
import { QuickActionsButton } from "./QuickActionsButton";
import { GEAR_LOCKED_MESSAGE } from "./messages";
import { EffectStatLine } from '../effects/EffectStatLine'
import { useCategoryEffects } from '../effects/useCategoryEffects'

export function EquipmentTab({ categoryId }: { categoryId: string }) {
    const allSlots = useStore(equipmentStore, (s) => s.slots);
    const status = useStore(equipmentStore, (s) => s.status);
    const bulkChanging = useStore(equipmentStore, (s) => s.pendingBulk !== null);
    const stats = useStore(statsStore, (s) => s.stats[categoryId]);
    const locked = useStore(taskStore, (s) => s.activeTask?.categoryId === categoryId);
    const effects = useCategoryEffects(categoryId);
    const [pickerSlotId, setPickerSlotId] = useState<string | null>(null);

    const slots = useMemo(() => allSlots.filter((s) => s.slot.categoryId === categoryId), [allSlots, categoryId]);
    const pickerSlot = slots.find((s) => s.slot.id === pickerSlotId) ?? null;

    const openPicker = (slotId: string) => {
        if (bulkChanging) return;
        if (locked) toast.warning(GEAR_LOCKED_MESSAGE);
        else setPickerSlotId(slotId);
    };

    useEffect(() => {
        if (status === "idle") loadEquipment().catch((error) => toast.error(errorMessage(error)));
    }, [status]);

    return (
        <ScrollView className="flex-1" contentContainerClassName="gap-2 pb-4" showsVerticalScrollIndicator={false}>
            {stats && (
                <Card className="gap-2 p-3">
                    <CardHeader title="Total stats" info="equipment" right={<StatList stats={stats} />} />
                    <View className="h-px bg-border" />
                    <CardHeader
                        title="Effects"
                        info="effects"
                        right={effects.length > 0
                            ? <EffectStatLine effects={effects} />
                            : <Text className="shrink text-right text-textMuted text-xs">None yet. Equip a ring to gain one.</Text>}
                    />
                </Card>
            )}

            {slots.length > 0 && (
                <>
                    <View className="flex-row flex-wrap -m-1">
                        {slots.map((slot) => (
                            <View key={slot.slot.id} className="w-1/2 p-1">
                                <SlotRow
                                    slot={slot}
                                    disabled={locked || bulkChanging}
                                    onPress={() => openPicker(slot.slot.id)}
                                />
                            </View>
                        ))}
                    </View>
                    <QuickActionsButton categoryId={categoryId} slots={slots} locked={locked} />
                </>
            )}

            {status === "ready" && slots.length === 0 && (
                <Text className="text-textMuted text-xs text-center">This category has no gear slots.</Text>
            )}

            {pickerSlot && <SlotPickerModal equippedSlot={pickerSlot} onClose={() => setPickerSlotId(null)} />}
        </ScrollView>
    );
}
