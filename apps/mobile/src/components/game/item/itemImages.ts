import type { ImageSourcePropType } from "react-native";
import type { EquipmentId, ResourceId } from "@idlerpg/shared/src/gameData";

export const RESOURCE_IMAGES = {
    iron: require("../../../../assets/items/resources/iron.png"),
    gold: require("../../../../assets/items/resources/gold.png"),
    diamond: require("../../../../assets/items/resources/diamond.png"),
    mossium: require("../../../../assets/items/resources/mossium.png"),
    magmite: require("../../../../assets/items/resources/magmite.png"),
    coal: require("../../../../assets/items/resources/coal.png"),
    iron_bar: require("../../../../assets/items/resources/iron_bar.png"),
    gold_bar: require("../../../../assets/items/resources/gold_bar.png"),
    diamond_bar: require("../../../../assets/items/resources/diamond_bar.png"),
    mossium_bar: require("../../../../assets/items/resources/mossium_bar.png"),
    magmite_bar: require("../../../../assets/items/resources/magmite_bar.png"),
    pine_log: require("../../../../assets/items/resources/pine_log.png"),
    oak_log: require("../../../../assets/items/resources/oak_log.png"),
    maple_log: require("../../../../assets/items/resources/maple_log.png"),
    mahogany_log: require("../../../../assets/items/resources/mahogany_log.png"),
    redwood_log: require("../../../../assets/items/resources/redwood_log.png"),
    jute: require("../../../../assets/items/resources/jute.png"),
    hemp: require("../../../../assets/items/resources/hemp.png"),
    flax: require("../../../../assets/items/resources/flax.png"),
    silk: require("../../../../assets/items/resources/silk.png"),
    spider_silk: require("../../../../assets/items/resources/spider_silk.png"),
    pine_planks: require("../../../../assets/items/resources/pine_planks.png"),
    oak_planks: require("../../../../assets/items/resources/oak_planks.png"),
    maple_planks: require("../../../../assets/items/resources/maple_planks.png"),
    mahogany_planks: require("../../../../assets/items/resources/mahogany_planks.png"),
    redwood_planks: require("../../../../assets/items/resources/redwood_planks.png"),
} satisfies Partial<Record<ResourceId, ImageSourcePropType>>;

export const EQUIPMENT_IMAGES = {
    iron_axe: require("../../../../assets/items/equipment/iron_axe.png"),
    gold_axe: require("../../../../assets/items/equipment/gold_axe.png"),
    diamond_axe: require("../../../../assets/items/equipment/diamond_axe.png"),
    mossium_axe: require("../../../../assets/items/equipment/mossium_axe.png"),
    magmite_axe: require("../../../../assets/items/equipment/magmite_axe.png"),
    iron_pickaxe: require("../../../../assets/items/equipment/iron_pickaxe.png"),
    gold_pickaxe: require("../../../../assets/items/equipment/gold_pickaxe.png"),
    diamond_pickaxe: require("../../../../assets/items/equipment/diamond_pickaxe.png"),
    mossium_pickaxe: require("../../../../assets/items/equipment/mossium_pickaxe.png"),
    magmite_pickaxe: require("../../../../assets/items/equipment/magmite_pickaxe.png"),
    iron_spade: require("../../../../assets/items/equipment/iron_spade.png"),
    gold_spade: require("../../../../assets/items/equipment/gold_spade.png"),
    diamond_spade: require("../../../../assets/items/equipment/diamond_spade.png"),
    mossium_spade: require("../../../../assets/items/equipment/mossium_spade.png"),
    magmite_spade: require("../../../../assets/items/equipment/magmite_spade.png"),
    iron_needle: require("../../../../assets/items/equipment/iron_needle.png"),
    gold_needle: require("../../../../assets/items/equipment/gold_needle.png"),
    diamond_needle: require("../../../../assets/items/equipment/diamond_needle.png"),
    mossium_needle: require("../../../../assets/items/equipment/mossium_needle.png"),
    magmite_needle: require("../../../../assets/items/equipment/magmite_needle.png"),
} satisfies Partial<Record<EquipmentId, ImageSourcePropType>>;

export const PLACEHOLDER_IMAGE: ImageSourcePropType = require("../../../../assets/items/placeholder.png");

export type ItemRef = { type: "resource" | "equipment"; id: string };

export function itemImage({ type, id }: ItemRef): ImageSourcePropType {
    const images: Record<string, ImageSourcePropType> = type === "resource" ? RESOURCE_IMAGES : EQUIPMENT_IMAGES;
    return images[id] ?? PLACEHOLDER_IMAGE;
}
