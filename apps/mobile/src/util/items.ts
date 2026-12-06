import type { ActiveListing, ClaimedItem, ItemStack } from "@idlerpg/shared";

export type ItemRef = { type: "resource" | "equipment"; id: string };

type ItemSource = ItemStack | ClaimedItem | ActiveListing;

export const itemRefOf = (item: ItemSource): ItemRef =>
    item.type === "resource" ? { type: "resource", id: item.resource.id } : { type: "equipment", id: item.equipment.id };

export const itemNameOf = (item: ItemSource): string =>
    item.type === "resource" ? item.resource.itemName : item.equipment.name;
