import type { AdminItemRef } from "@idlerpg/shared";

type ItemIdentity = Pick<AdminItemRef, "kind" | "id" | "rarityId">;

export const itemKeyString = (item: ItemIdentity) => `${item.kind}:${item.id}:${item.rarityId}`;

export const itemMarketHref = (item: ItemIdentity, days: number) =>
    `/economy/items/${item.kind}/${encodeURIComponent(item.id)}/${encodeURIComponent(item.rarityId)}?days=${days}`;
