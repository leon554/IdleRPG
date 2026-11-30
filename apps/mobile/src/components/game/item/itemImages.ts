import type { ImageSourcePropType } from "react-native";
import type { EquipmentId, ResourceId } from "@idlerpg/shared/src/gameData";

// The translation layer from item ids to bundled artwork (apps/mobile/assets/items).
// Metro only bundles images it sees in a literal require(), so every image is listed here by hand.
//
// To add art: export it as a 24x24 transparent PNG upscaled 8x with nearest-neighbour (192x192),
// save it as assets/items/{resources|equipment}/{id}.png, and add one line below.
// Typed by the game data ids, so a typo or a removed item is a type error. Items without art yet
// fall back to PLACEHOLDER_IMAGE (once every item has art, change Partial<Record<…>> to Record<…>
// and a missing image becomes a type error too).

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
} satisfies Partial<Record<ResourceId, ImageSourcePropType>>;

export const EQUIPMENT_IMAGES = {
    iron_axe: require("../../../../assets/items/equipment/iron_axe.png"),
    gold_axe: require("../../../../assets/items/equipment/gold_axe.png"),
    diamond_axe: require("../../../../assets/items/equipment/diamond_axe.png"),
    mossium_axe: require("../../../../assets/items/equipment/mossium_axe.png"),
    magmite_axe: require("../../../../assets/items/equipment/magmite_axe.png"),
} satisfies Partial<Record<EquipmentId, ImageSourcePropType>>;

export const PLACEHOLDER_IMAGE: ImageSourcePropType = require("../../../../assets/items/placeholder.png");

export type ItemRef = { type: "resource" | "equipment"; id: string };

// The art for an item. Unknown ids (e.g. an item the server added after this app version) get the placeholder.
export function itemImage({ type, id }: ItemRef): ImageSourcePropType {
    const images: Record<string, ImageSourcePropType> = type === "resource" ? RESOURCE_IMAGES : EQUIPMENT_IMAGES;
    return images[id] ?? PLACEHOLDER_IMAGE;
}
