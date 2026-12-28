import type { ItemStack } from "@idlerpg/shared";
import { itemNameOf } from "@/util/items";
import { GameDataUtil } from "@/util/game-data-util";
import type { SegmentedControlOption } from "@/components/primitives/SegmentedControl";

export type InventoryItemGroup = ItemStack[];

export type InventorySortId = "tier" | "quantity" | "rarity";

export const INVENTORY_SORT_OPTIONS: SegmentedControlOption<InventorySortId>[] = [
    { value: "tier", label: "Tier", icon: "layers-outline" },
    { value: "quantity", label: "Quantity", icon: "sort-numeric-descending" },
    { value: "rarity", label: "Rarity", icon: "star-outline" },
];

const groupName = (group: InventoryItemGroup) => itemNameOf(group[0]);

const groupTier = (group: InventoryItemGroup) => {
    const stack = group[0];
    return stack.type === "resource" ? stack.resource.tier : stack.equipment.tier;
};

const groupQuantity = (group: InventoryItemGroup) => group.reduce((total, stack) => total + stack.quantity, 0);

const groupRarest = (group: InventoryItemGroup) =>
    group.reduce((best, stack) => (stack.rarity.tier > best.rarity.tier ? stack : best));

const byName = (a: InventoryItemGroup, b: InventoryItemGroup) => groupName(a).localeCompare(groupName(b));

const COMPARATORS: Record<InventorySortId, (a: InventoryItemGroup, b: InventoryItemGroup) => number> = {
    tier: GameDataUtil.byTierThenName(groupTier, groupName),
    quantity: (a, b) => groupQuantity(b) - groupQuantity(a) || byName(a, b),
    rarity: (a, b) => {
        const rarestA = groupRarest(a);
        const rarestB = groupRarest(b);
        return rarestB.rarity.tier - rarestA.rarity.tier || rarestB.quantity - rarestA.quantity || byName(a, b);
    },
};

export const sortInventory = (groups: InventoryItemGroup[], sort: InventorySortId) =>
    [...groups].sort(COMPARATORS[sort]);
