import { View } from "react-native";
import { slotIdsInGroup, type EquippedSlot, type UnequipGroup } from "@idlerpg/shared";
import { Button } from "@/components/primitives/Button";
import { Card } from "@/components/primitives/Card";
import { CardHeader } from "@/components/primitives/CardHeader";
import { toast } from "@/components/primitives/Toast";
import { errorMessage } from "@/lib/api-service-layer/errors";
import { useStore } from "@/lib/store";
import { equipmentStore, selectEquipmentChanging, unequipGroup } from "@/stores/equipment";
import { GEAR_LOCKED_MESSAGE } from "./messages";

const GROUP_BUTTONS: { group: UnequipGroup; title: string; gearName: string }[] = [
    { group: "all", title: "All", gearName: "gear" },
    { group: "clothes", title: "Clothes", gearName: "clothes" },
    { group: "tools", title: "Tools", gearName: "tools" },
];

type UnequipCardProps = {
    categoryId: string;
    slots: EquippedSlot[];
    locked: boolean;
};

export function UnequipCard({ categoryId, slots, locked }: UnequipCardProps) {
    const pendingGroup = useStore(equipmentStore, (s) => s.pendingGroup);
    const changing = useStore(equipmentStore, selectEquipmentChanging);

    const hasGearIn = (group: UnequipGroup) => {
        const slotIds = slotIdsInGroup(categoryId, group);
        return slots.some(({ slot, equipped }) => equipped !== null && slotIds.includes(slot.id));
    };

    const blockedReason = (group: UnequipGroup, gearName: string) => {
        if (locked) return GEAR_LOCKED_MESSAGE;
        if (!hasGearIn(group)) return `You don't have any ${gearName} to unequip.`;
        return null;
    };

    const unequip = async (group: UnequipGroup, gearName: string) => {
        try {
            await unequipGroup(categoryId, group);
            toast.success(`Unequipped all ${gearName}`);
        } catch (error) {
            toast.error(errorMessage(error));
        }
    };

    return (
        <Card className="gap-2 p-3">
            <CardHeader title="Unequip" />
            <View className="flex-row gap-2">
                {GROUP_BUTTONS.map(({ group, title, gearName }) => {
                    const blocked = blockedReason(group, gearName);
                    return (
                        <Button
                            key={group}
                            title={title}
                            size="sm"
                            variant="secondary"
                            className={`flex-1 px-2 ${blocked ? "opacity-50" : ""}`}
                            textClassName="font-normal text-textMuted"
                            accessibilityLabel={`Unequip all ${gearName}`}
                            loading={pendingGroup === group}
                            disabled={changing}
                            onPress={() => blocked ? toast.warning(blocked) : unequip(group, gearName)}
                        />
                    );
                })}
            </View>
        </Card>
    );
}
