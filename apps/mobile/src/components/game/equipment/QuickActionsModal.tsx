import { useMemo } from "react";
import { ActivityIndicator, Text, View } from "react-native";
import { bestGearChanges, slotIdsInGroup, type EquippedSlot, type UnequipGroup } from "@idlerpg/shared";
import { Card } from "@/components/primitives/Card";
import { Modal } from "@/components/primitives/Modal";
import { toast } from "@/components/primitives/Toast";
import { errorMessage } from "@/lib/api-service-layer/errors";
import { useStore } from "@/lib/store";
import { equipBest, equipmentStore, selectEquipmentChanging, unequipGroup, type BulkChange } from "@/stores/equipment";
import { inventoryStore } from "@/stores/inventory";
import { progressStore } from "@/stores/progress";
import { colors } from "@/theme";
import { EquipmentList } from "./EquipmentList";

type QuickAction = {
    id: BulkChange;
    title: string;
    description: string;
    available: boolean;
    unavailableMessage: string;
    successMessage: string;
    run: () => Promise<void>;
};

const UNEQUIP_ACTIONS: { group: UnequipGroup; gearName: string; description: string }[] = [
    { group: "all", gearName: "gear", description: "Takes off everything, including your ring" },
    { group: "clothes", gearName: "clothes", description: "Keeps your tools and ring on" },
    { group: "tools", gearName: "tools", description: "Keeps your clothes and ring on" },
];

type QuickActionsModalProps = {
    categoryId: string;
    slots: EquippedSlot[];
    onClose: () => void;
};

export function QuickActionsModal({ categoryId, slots, onClose }: QuickActionsModalProps) {
    const pendingBulk = useStore(equipmentStore, (s) => s.pendingBulk);
    const changing = useStore(equipmentStore, selectEquipmentChanging);
    const stacks = useStore(inventoryStore, (s) => s.inventory?.equipment);
    const level = useStore(progressStore, (p) => p.progress[categoryId]?.level) ?? 1;

    const hasBetterGear = useMemo(() => bestGearChanges(slots, stacks ?? [], level).length > 0, [slots, stacks, level]);

    const hasGearIn = (group: UnequipGroup) => {
        const slotIds = slotIdsInGroup(categoryId, group);
        return slots.some(({ slot, equipped }) => equipped !== null && slotIds.includes(slot.id));
    };

    const actions: QuickAction[] = [
        {
            id: "equip-best",
            title: "Equip best gear",
            description: "Puts on the strongest gear you own",
            available: hasBetterGear,
            unavailableMessage: "You don't have any better gear to equip.",
            successMessage: "Equipped your best gear",
            run: () => equipBest(categoryId),
        },
        ...UNEQUIP_ACTIONS.map(({ group, gearName, description }) => ({
            id: group,
            title: `Unequip all ${gearName}`,
            description,
            available: hasGearIn(group),
            unavailableMessage: `You don't have any ${gearName} to unequip.`,
            successMessage: `Unequipped all ${gearName}`,
            run: () => unequipGroup(categoryId, group),
        })),
    ];

    const perform = async ({ available, unavailableMessage, successMessage, run }: QuickAction) => {
        if (changing) return;
        if (!available) {
            toast.warning(unavailableMessage);
            return;
        }
        try {
            await run();
            toast.success(successMessage);
            onClose();
        } catch (error) {
            toast.error(errorMessage(error));
        }
    };

    return (
        <Modal visible onClose={onClose} title="Quick actions">
            <EquipmentList>
                {actions.map((action) => (
                    <QuickActionRow
                        key={action.id}
                        action={action}
                        loading={pendingBulk === action.id}
                        onPress={() => perform(action)}
                    />
                ))}
            </EquipmentList>
        </Modal>
    );
}

type QuickActionRowProps = {
    action: QuickAction;
    loading: boolean;
    onPress: () => void;
};

function QuickActionRow({ action: { title, description, available }, loading, onPress }: QuickActionRowProps) {
    return (
        <Card variant="none" className="p-3 active:bg-surfaceRaisedRaised" onPress={onPress}>
            <View className={`flex-row items-center justify-between gap-2 ${available ? "" : "opacity-50"}`}>
                <View className="flex-1 gap-1">
                    <Text className="text-textPrimary">{title}</Text>
                    <Text className="text-textMuted text-xs">{description}</Text>
                </View>
                {loading && <ActivityIndicator size="small" color={colors.primary} />}
            </View>
        </Card>
    );
}
