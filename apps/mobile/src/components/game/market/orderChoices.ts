import type { Inventory, Rarity } from "@idlerpg/shared";
import { EQUIPMENT, RARITIES, RESOURCES, type RarityDef, type RarityId } from "@idlerpg/shared/src/gameData";
import type { ItemRef } from "../item/itemImages";

export type OrderChoice = {
    key: string;
    item: ItemRef;
    name: string;
    vendorPrice: number;       
    rarities: Rarity[];        
    owned?: number;          
};


export const ALL_RARITIES: Rarity[] = (Object.entries(RARITIES) as [RarityId, RarityDef][])
    .map(([id, def]) => ({ id, ...def }))
    .sort((a, b) => a.tier - b.tier);


export const BUY_CHOICES: OrderChoice[] = [
    ...Object.entries(RESOURCES).map(([id, def]): OrderChoice => ({
        key: `resource:${id}`, item: { type: "resource", id }, name: def.itemName, vendorPrice: def.vendorPrice, rarities: ALL_RARITIES,
    })),
    ...Object.entries(EQUIPMENT).map(([id, def]): OrderChoice => ({
        key: `equipment:${id}`, item: { type: "equipment", id }, name: def.name, vendorPrice: def.vendorPrice,
        rarities: ALL_RARITIES.filter((r) => r.id in def.stats),
    })),
].sort((a, b) => a.name.localeCompare(b.name));


export function sellChoices(inventory: Inventory | null): OrderChoice[] {
    if (!inventory) return [];
    return [...inventory.resources, ...inventory.equipment].map((stack): OrderChoice => {
        const item: ItemRef = stack.type === "resource" ? { type: "resource", id: stack.resource.id } : { type: "equipment", id: stack.equipment.id };
        return {
            key: `${item.type}:${item.id}:${stack.rarity.id}`,
            item,
            name: stack.type === "resource" ? stack.resource.itemName : stack.equipment.name,
            vendorPrice: stack.type === "resource" ? stack.resource.vendorPrice : stack.equipment.vendorPrice,
            rarities: [stack.rarity],
            owned: stack.quantity,
        };
    });
}
