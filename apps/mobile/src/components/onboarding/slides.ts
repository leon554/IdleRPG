import type { RarityId } from "@idlerpg/shared";
import type { ItemRef } from "@/util/items";

export type WelcomeSlideDef = {
    key: string;
    title: string;
    body: string;
    items: { item: ItemRef; rarity: RarityId }[];
};

const resource = (id: string): ItemRef => ({ type: "resource", id });
const equipment = (id: string): ItemRef => ({ type: "equipment", id });

export const WELCOME_SLIDES: WelcomeSlideDef[] = [
    {
        key: "gather",
        title: "Gather resources",
        body: "Mine ore, chop wood, forage fibres and hunt across four gathering skills. Your tasks keep running while you're away.",
        items: [
            { item: resource("iron"), rarity: "common" },
            { item: resource("pine_log"), rarity: "uncommon" },
            { item: resource("jute"), rarity: "rare" },
            { item: resource("cobalt"), rarity: "epic" },
        ],
    },
    {
        key: "craft",
        title: "Craft your gear",
        body: "Smelt bars, weave cloth and tan leather, then forge tools and armour. Better materials roll rarer, stronger gear.",
        items: [
            { item: resource("iron_bar"), rarity: "common" },
            { item: resource("pine_planks"), rarity: "uncommon" },
            { item: equipment("iron_pickaxe"), rarity: "epic" },
            { item: equipment("cobalt_sickle"), rarity: "legendary" },
        ],
    },
    {
        key: "trade",
        title: "Trade with players",
        body: "Buy what you need and sell what you don't on the player market. Rare finds fetch the best prices.",
        items: [
            { item: resource("obsidian"), rarity: "rare" },
            { item: resource("rhodonite_bar"), rarity: "epic" },
            { item: equipment("cobalt_axe"), rarity: "legendary" },
            { item: resource("magmite"), rarity: "mythical" },
        ],
    },
];
