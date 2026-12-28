import { createStore } from "@/lib/store";
import { request } from "@/lib/api-service-layer/util";
import { isApiError } from "@/lib/api-service-layer/errors";
import type { EquipmentStack, EquipBestRequest, EquippedSlot, EquipRequest, Inventory, UnequipGroup, UnequipGroupRequest, UnequipRequest } from "@idlerpg/shared";
import { refresh } from "./refresh";
import { inventoryStore } from "./inventory";

export type BulkChange = UnequipGroup | "equip-best";

type PendingChange = {
    pendingSlotId: string | null;
    pendingTarget: string | null;
    pendingBulk: BulkChange | null;
};

type EquipmentState = PendingChange & {
    slots: EquippedSlot[];
    status: "idle" | "loading" | "ready" | "error";
};

const NOTHING_PENDING: PendingChange = { pendingSlotId: null, pendingTarget: null, pendingBulk: null };

export const UNEQUIP_TARGET = "unequip";
export const stackTarget = (stack: EquipmentStack) => `${stack.equipment.id}:${stack.rarity.id}`;

export const equipmentStore = createStore<EquipmentState>({ slots: [], status: "idle", ...NOTHING_PENDING });

export const loadEquipment = async () => {
    if (equipmentStore.getState().status !== "ready") equipmentStore.setState({ status: "loading" });
    try {
        const slots = await request<EquippedSlot[]>("/gamedata/equipment");
        equipmentStore.setState({ slots, status: "ready" });
    } catch (error) {
        equipmentStore.setState({ status: "error" });
        throw error;
    }
};

const changeEquipment = async (pending: Partial<PendingChange>, path: string, body: EquipRequest | EquipBestRequest | UnequipRequest | UnequipGroupRequest) => {
    equipmentStore.setState({ ...NOTHING_PENDING, ...pending });
    try {
        const slots = await request<EquippedSlot[]>(path, { method: "POST", body: JSON.stringify(body) });
        const inventory = await request<Inventory>("/gamedata/inventory");
        equipmentStore.setState({ slots, status: "ready", ...NOTHING_PENDING });
        inventoryStore.setState({ inventory, status: "ready" });
        await refresh("stats", "quests");
    } catch (error) {
        if (isApiError(error, "not_enough_items") || isApiError(error, "slot_locked_by_task")) {
            await refresh("inventory", "task", "equipment").catch(() => {});
        }
        throw error;
    } finally {
        equipmentStore.setState(NOTHING_PENDING);
    }
};

export const equipItem = (slotId: string, stack: EquipmentStack) =>
    changeEquipment(
        { pendingSlotId: slotId, pendingTarget: stackTarget(stack) },
        "/gamedata/equipment/equip",
        { slotId, equipmentId: stack.equipment.id, rarityId: stack.rarity.id },
    );

export const equipBest = (categoryId: string) =>
    changeEquipment({ pendingBulk: "equip-best" }, "/gamedata/equipment/equip-best", { categoryId });

export const unequipItem = (slotId: string) =>
    changeEquipment({ pendingSlotId: slotId, pendingTarget: UNEQUIP_TARGET }, "/gamedata/equipment/unequip", { slotId });

export const unequipGroup = (categoryId: string, group: UnequipGroup) =>
    changeEquipment({ pendingBulk: group }, "/gamedata/equipment/unequip-group", { categoryId, group });

export const selectEquipmentChanging = (s: EquipmentState) => s.pendingSlotId !== null || s.pendingBulk !== null;
