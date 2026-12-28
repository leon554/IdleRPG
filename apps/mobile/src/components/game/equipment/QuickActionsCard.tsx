import { useMemo } from "react";
import { View } from "react-native";
import { bestGearChanges, slotIdsInGroup, type EquippedSlot, type UnequipGroup } from "@idlerpg/shared";
import { Button } from "@/components/primitives/Button";
import { Card } from "@/components/primitives/Card";
import { CardHeader } from "@/components/primitives/CardHeader";
import { CardSection } from "@/components/primitives/CardSection";
import { toast } from "@/components/primitives/Toast";
import { errorMessage } from "@/lib/api-service-layer/errors";
import { useStore } from "@/lib/store";
import { equipBest, equipmentStore, selectEquipmentChanging, unequipGroup } from "@/stores/equipment";
import { inventoryStore } from "@/stores/inventory";
import { progressStore } from "@/stores/progress";
import { GEAR_LOCKED_MESSAGE } from "./messages";

const UNEQUIP_BUTTONS: { group: UnequipGroup; title: string; gearName: string }[] = [
    { group: "all", title: "All", gearName: "gear" },
    { group: "clothes", title: "Clothes", gearName: "clothes" },
    { group: "tools", title: "Tools", gearName: "tools" },
];

type QuickActionsCardProps = {
    categoryId: string;
    slots: EquippedSlot[];
    locked: boolean;
};

export function QuickActionsCard({ categoryId, slots, locked }: QuickActionsCardProps) {
    const pendingBulk = useStore(equipmentStore, (s) => s.pendingBulk);
    const stacks = useStore(inventoryStore, (s) => s.inventory?.equipment);
    const level = useStore(progressStore, (p) => p.progress[categoryId]?.level) ?? 1;

    const hasBetterGear = useMemo(() => bestGearChanges(slots, stacks ?? [], level).length > 0, [slots, stacks, level]);

    const hasGearIn = (group: UnequipGroup) => {
        const slotIds = slotIdsInGroup(categoryId, group);
        return slots.some(({ slot, equipped }) => equipped !== null && slotIds.includes(slot.id));
    };

    const blockedReason = (available: boolean, unavailableMessage: string) => {
        if (locked) return GEAR_LOCKED_MESSAGE;
        return available ? null : unavailableMessage;
    };

    return (
        <Card className="gap-2 p-3">
            <CardHeader title="Quick actions" />
            <View className="flex-row">
                <ActionButton
                    title="Equip best"
                    accessibilityLabel="Equip best gear"
                    loading={pendingBulk === "equip-best"}
                    blockedReason={blockedReason(hasBetterGear, "You don't have any better gear to equip.")}
                    successMessage="Equipped your best gear"
                    action={() => equipBest(categoryId)}
                />
            </View>
            <CardSection title="Unequip">
                <View className="flex-row gap-2">
                    {UNEQUIP_BUTTONS.map(({ group, title, gearName }) => (
                        <ActionButton
                            key={group}
                            title={title}
                            accessibilityLabel={`Unequip all ${gearName}`}
                            loading={pendingBulk === group}
                            blockedReason={blockedReason(hasGearIn(group), `You don't have any ${gearName} to unequip.`)}
                            successMessage={`Unequipped all ${gearName}`}
                            action={() => unequipGroup(categoryId, group)}
                        />
                    ))}
                </View>
            </CardSection>
        </Card>
    );
}

type ActionButtonProps = {
    title: string;
    accessibilityLabel: string;
    loading: boolean;
    blockedReason: string | null;
    successMessage: string;
    action: () => Promise<void>;
};

function ActionButton({ title, accessibilityLabel, loading, blockedReason, successMessage, action }: ActionButtonProps) {
    const changing = useStore(equipmentStore, selectEquipmentChanging);

    const run = async () => {
        if (blockedReason) {
            toast.warning(blockedReason);
            return;
        }
        try {
            await action();
            toast.success(successMessage);
        } catch (error) {
            toast.error(errorMessage(error));
        }
    };

    return (
        <Button
            title={title}
            size="sm"
            variant="secondary"
            className={`flex-1 px-2 ${blockedReason ? "opacity-50" : ""}`}
            textClassName="font-normal text-textMuted"
            accessibilityLabel={accessibilityLabel}
            loading={loading}
            disabled={changing}
            onPress={run}
        />
    );
}
