import type { ItemStack } from "@idlerpg/shared";
import { itemNameOf } from "@/util/items";
import { GameDataUtil } from "@/util/game-data-util";
import type { SegmentedControlOption } from "@/components/primitives/SegmentedControl";

export type InventoryItemGroup = ItemStack[];

export type InventorySortId = "tier" | "name" | "quantity";

export const INVENTORY_SORT_OPTIONS: SegmentedControlOption<InventorySortId>[] = [
    { value: "tier", label: "Tier", icon: "layers-outline" },
    { value: "name", label: "Name", icon: "sort-alphabetical-ascending" },
    { value: "quantity", label: "Quantity", icon: "sort-numeric-descending" },
];

const groupName = (group: InventoryItemGroup) => itemNameOf(group[0]);

const groupTier = (group: InventoryItemGroup) => {
    const stack = group[0];
    return stack.type === "resource" ? stack.resource.tier : stack.equipment.tier;
};

const groupQuantity = (group: InventoryItemGroup) => group.reduce((total, stack) => total + stack.quantity, 0);

const byName = (a: InventoryItemGroup, b: InventoryItemGroup) => groupName(a).localeCompare(groupName(b));

const COMPARATORS: Record<InventorySortId, (a: InventoryItemGroup, b: InventoryItemGroup) => number> = {
    tier: GameDataUtil.byTierThenName(groupTier, groupName),
    name: byName,
    quantity: (a, b) => groupQuantity(b) - groupQuantity(a) || byName(a, b),
};

export const sortInventory = (groups: InventoryItemGroup[], sort: InventorySortId) =>
    [...groups].sort(COMPARATORS[sort]);
