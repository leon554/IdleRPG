import { createStore } from "@/lib/store";
import { request } from "@/lib/api-service-layer/util";
import { isApiError } from "@/lib/api-service-layer/errors";
import type { Inventory, ItemStack, VendorSellRequest, VendorSellResult } from "@idlerpg/shared";
import { itemRefOf, type ItemRef } from "@/util/items";

type InventoryState = {
    inventory: Inventory | null;
    status: "idle" | "loading" | "ready" | "error";
    selling: boolean; 
    upgrading: boolean;
};

export const inventoryStore = createStore<InventoryState>({ inventory: null, status: "idle", selling: false, upgrading: false });

export const loadInventory = async () => {
    if (inventoryStore.getState().status !== "ready") inventoryStore.setState({ status: "loading" });
    try {
        const inventory = await request<Inventory>("/gamedata/inventory");
        inventoryStore.setState({ inventory, status: "ready" });
    } catch (error) {
        inventoryStore.setState({ status: "error" });
        throw error;
    }
};

export const addManualInventoryLoadData = (inventory: Inventory) => {
    inventoryStore.setState({ inventory, status: "ready" });
}

export const setInventoryGold = (gold: number) => {
    const { inventory } = inventoryStore.getState();
    if (inventory) inventoryStore.setState({ inventory: { ...inventory, gold } });
};

export const selectGold = (s: InventoryState) => s.inventory?.gold ?? 0;

export const sellStack = async (stack: ItemStack, quantity: number): Promise<VendorSellResult> => {
    inventoryStore.setState({ selling: true });
    try {
        const body: VendorSellRequest = {
            itemType: stack.type,
            itemId: stack.type === "resource" ? stack.resource.id : stack.equipment.id,
            rarityId: stack.rarity.id,
            quantity,
        };
        const result = await request<VendorSellResult>("/gamedata/inventory/sell", { method: "POST", body: JSON.stringify(body) });
        await loadInventory();
        return result;
    } catch (error) {
        if (isApiError(error, "not_enough_items")) await loadInventory().catch(() => {});
        throw error;
    } finally {
        inventoryStore.setState({ selling: false });
    }
};

export const increaseInventorySpace = async () => {
    inventoryStore.setState({ upgrading: true });
    try {
        await request("/gamedata/inventory/upgrade", { method: "POST" });
        await loadInventory();
    } catch (error) {
        if (isApiError(error, "not_enough_gold")) await loadInventory().catch(() => {});
        throw error;
    } finally {
        inventoryStore.setState({ upgrading: false });
    }
};

export const selectInventoryFull = (s: InventoryState) =>
    s.inventory !== null && s.inventory.usedSpace >= s.inventory.maxSpace;

export const selectOwnedQuantity = (item: ItemRef, rarityId: string) => (s: InventoryState) => {
    const stacks: ItemStack[] = (item.type === "resource" ? s.inventory?.resources : s.inventory?.equipment) ?? [];
    return stacks.find((stack) => itemRefOf(stack).id === item.id && stack.rarity.id === rarityId)?.quantity ?? 0;
};
