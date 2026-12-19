import { useMemo, useState } from "react";
import { ActivityIndicator, Text, View } from "react-native";
import { ModalScrollView } from "@/components/primitives/ModalScroll";
import { equipmentEffect, equipmentFitsSlot, type CategoryStats, type EquipmentStack, type EquippedSlot } from "@idlerpg/shared";
import { Modal } from "@/components/primitives/Modal";
import { Card } from "@/components/primitives/Card";
import { SegmentedControl, type SegmentedControlOption } from "@/components/primitives/SegmentedControl";
import { SwipeableTabs, useTabPosition } from "@/components/primitives/SwipeableTabs";
import { toast } from "@/components/primitives/Toast";
import { useStore } from "@/lib/store";
import { errorMessage } from "@/lib/api-service-layer/errors";
import { GameDataUtil } from "@/util/game-data-util";
import { equipItem, equipmentStore, stackTarget, unequipItem, UNEQUIP_TARGET } from "@/stores/equipment";
import { colors } from "@/theme";
import { inventoryStore } from "@/stores/inventory";
import { progressStore } from "@/stores/progress";
import { GearSummary } from "./GearSummary";
import { ItemIcon } from "../item/ItemIcon";
import { EquipmentRow } from "./EquipmentRow";
import { SlotCatalogue } from "./SlotCatalogue";

const NO_STATS: CategoryStats = { progress: 0, quality: 0, yield: 0, gatheringPoints: 0 };
const statScore = (s: CategoryStats | null) => (s ? s.progress + s.quality + s.yield + s.gatheringPoints : -1);

type Candidate = { stack: EquipmentStack; blockedReason: string | null };

type Tab = "owned" | "all";
const TABS: readonly Tab[] = ["owned", "all"];
const TAB_OPTIONS: SegmentedControlOption<Tab>[] = [
    { value: "owned", label: "Your items", icon: "package-variant-closed" },
    { value: "all", label: "All items", icon: "format-list-bulleted" },
];


export function SlotPickerModal({ equippedSlot, onClose }: { equippedSlot: EquippedSlot; onClose: () => void }) {
    const { slot, equipped } = equippedSlot;
    const stacks = useStore(inventoryStore, (s) => s.inventory?.equipment);
    const level = useStore(progressStore, (p) => p.progress[slot.categoryId]?.level) ?? 1;
    const pendingTarget = useStore(equipmentStore, (s) => (s.pendingSlotId === slot.id ? s.pendingTarget : null));
    const pending = pendingTarget !== null;
    const [tab, setTab] = useState<Tab>("owned");
    const position = useTabPosition(TABS, tab);

    const equippedGear = {
        stats: equipped?.stats ?? NO_STATS,
        effect: equipped ? equipmentEffect(equipped.equipment.id, equipped.rarity.id) : null,
    };

    const candidates = useMemo<Candidate[]>(() => (stacks ?? [])
        .filter((s) => equipmentFitsSlot(s.equipment, slot))
        .map((stack) => ({
            stack,
            blockedReason: !stack.stats
                ? "Can't be equipped at this rarity"
                : level < stack.equipment.levelRequirement
                    ? `Requires ${GameDataUtil.categoryName(slot.categoryId)} Lv ${stack.equipment.levelRequirement}`
                    : null,
        }))
        .sort((a, b) => Number(a.blockedReason !== null) - Number(b.blockedReason !== null) || statScore(b.stack.stats) - statScore(a.stack.stats)),
    [stacks, slot, level]);

    const run = async (action: () => Promise<void>, message: string) => {
        if (pending) return;
        try {
            await action();
            toast.success(message);
        } catch (error) {
            toast.error(errorMessage(error));
        }
    };

    return (
        <Modal visible onClose={onClose} title={slot.name} scrollable={false} dragFromContent={false} fixedHeight closeButton className="gap-2">

            {equipped ? (
                <Card
                    variant="raised"
                    className="p-3"
                    onPress={pending ? undefined : () => run(() => unequipItem(slot.id), `Unequipped ${equipped.equipment.name}`)}
                >
                    <View className="flex-row items-center justify-between">
                        <View className="flex-row items-center gap-1.5 flex-1">
                            <ItemIcon item={{ type: "equipment", id: equipped.equipment.id }} rarity={equipped.rarity} size={36} />
                            <View className="gap-1">
                                <Text className="text-textPrimary">{equipped.equipment.name}</Text>
                                <GearSummary stats={equipped.stats} effect={equippedGear.effect} />
                            </View>
                        </View>
                        {pendingTarget === UNEQUIP_TARGET
                            ? <ActivityIndicator size="small" color={colors.primary} />
                            : <Text className={`text-primary text-xs ${pending ? "opacity-50" : ""}`}>Unequip</Text>}
                    </View>
                </Card>
            ) : 
                <Card variant="raised" className="p-3 py-5">
                    <Text className="text-textMuted">Empty</Text>
                </Card>
            }

            <SegmentedControl<Tab> options={TAB_OPTIONS} value={tab} onChange={setTab} position={position} />

            <SwipeableTabs
                values={TABS}
                value={tab}
                onChange={setTab}
                position={position}
                className="grow shrink"
                renderPage={(page) => (
                    <ModalScrollView className="flex-1" showsVerticalScrollIndicator={false}>
                        {page === "all" ? <SlotCatalogue slot={slot} /> : (
                            candidates.length === 0 ? (
                                <Card variant="raised" className="p-3 py-5">
                                    <Text className="text-textMuted">You don&apos;t have any items that fit this slot.</Text>
                                </Card>
                            ) : (
                                <View className="gap-2">
                                    {candidates.map(({ stack, blockedReason }) => (
                                        <EquipmentRow
                                            key={`${stack.equipment.id}:${stack.rarity.id}`}
                                            equipmentId={stack.equipment.id}
                                            name={stack.equipment.name}
                                            rarity={stack.rarity}
                                            dimmed={blockedReason !== null}
                                            meta={<Text className="text-textMuted text-xs">×{stack.quantity}</Text>}
                                            detail={blockedReason
                                                ? <Text className="text-xs text-danger">{blockedReason}</Text>
                                                : <GearSummary
                                                    stats={stack.stats!}
                                                    effect={equipmentEffect(stack.equipment.id, stack.rarity.id)}
                                                    compareTo={equippedGear}
                                                />}
                                            trailing={!blockedReason && (pendingTarget === stackTarget(stack)
                                                ? <ActivityIndicator size="small" color={colors.primary} />
                                                : <Text className={`text-primary text-xs ${pending ? "opacity-50" : ""}`}>{equipped ? "Swap" : "Equip"}</Text>)}
                                            onPress={blockedReason ? undefined
                                                : () => run(() => equipItem(slot.id, stack), `Equipped ${stack.equipment.name}`)}
                                        />
                                    ))}
                                </View>
                            )
                        )}
                    </ModalScrollView>
                )}
            />
        </Modal>
    );
}
