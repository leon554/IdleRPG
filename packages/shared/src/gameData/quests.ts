import type { CategoryId } from "./categories.js";
import { EQUIPMENT, type EquipmentId } from "./equipment/index.js";
import { levelForXp } from "./progression.js";
import { RARITIES, RARITY_LIST, type RarityId } from "./rarities.js";
import type { ResourceId } from "./resources.js";

export type QuestEvent =
    | { type: "gather"; resourceId: ResourceId; amount: number; rarityId?: RarityId }
    | { type: "equip"; equipmentId: EquipmentId; amount: number; rarityId?: RarityId }
    | { type: "craft"; itemType: "resource"; resourceId: ResourceId ; amount: number; rarityId?: RarityId }
    | { type: "craft"; itemType: "equipment"; equipmentId: EquipmentId ; amount: number; rarityId?: RarityId }
    | { type: "xp"; categoryId: CategoryId; amount: number }
    | { type: "level"; categoryId: CategoryId; level: number }
    | { type: "quest"; questId: QuestId; amount: number }

const WRITEABLE_TYPES = ["gather", "equip", "craft"] as const;
type WriteableType = (typeof WRITEABLE_TYPES)[number];
type WriteableEvent = Extract<QuestEvent, { type: WriteableType }>;

export const QUEST_IDS = [
    "first_swing",
    "fire_and_timber",
    "first_pickaxe",
    "tools_of_the_trade",
    "forager_and_hunter",
    "needle_and_hide",
    "deeper_veins",
    "branching_out",
    "lucky_strike",
    "into_the_dark",
    "master_of_the_forge",
    "heart_of_the_mountain",
    "glittering_depths",
    "the_last_vein",
    "master_miner",
    "forged_in_legend",
    "epic_outfitter",
    "legendary_outfitter",
    "mythical_outfitter",
] as const;
export type QuestId = (typeof QUEST_IDS)[number];
export type QuestCounters = Partial<Record<QuestKey, number>>;

export type QuestStep = {
    id: string;
    name: string;
    objective: QuestEvent;
};

export type QuestRequirmentStep = {
    id: string;
    name: string;
    requirment: QuestEvent;
};

export type QuestKey = 
    | `c:${EquipmentId | ResourceId}:${RarityId | "*"}`
    | `g:${ResourceId}:${RarityId | "*"}`
    | `e:${EquipmentId}:${RarityId | "*"}`
    | `x:${CategoryId}`
    | `q:${QuestId}`


export type QuestReward = 
    | {type: "gold"; amount: number}
    | {type: "resource"; resourceId: ResourceId; rarityId: RarityId; amount: number}
    | {type: "equipment"; equipmentId: EquipmentId; rarityId: RarityId; amount: number}
    | {type: "xp"; categoryId: CategoryId, amount: number}

export type Quest = {
    id: string
    name: string;
    description: string;
    steps: QuestStep[];
    requirments?: QuestRequirmentStep[];
    rewards: QuestReward[];
};

export type QuestRow = {
    userId: string;
    questId: string;
    startedAt: string;
    questStartProgress: QuestCounters;
    claimedAt: string | null;
};

export type APIGetQuestReturn = {
    quests: QuestRow[],
    userProgress: QuestCounters
}

export type EventAction = {action: "write", key: QuestKey, amount: number} | {action: "no-action"}
export type StepProgress = { kind: "count" | "level"; current: number; target: number }

export class QuestUtils {
    private constructor() {} 

    private static writeableEventTypes: ReadonlySet<string> = new Set(WRITEABLE_TYPES);
    private static rarityIds: readonly RarityId[] = RARITY_LIST.map((rarity) => rarity.id);

    static getProgress(event: QuestEvent, progress: QuestCounters, baselineProgress: QuestCounters = {}): StepProgress {
        const keys = this.generateQuestKeyRarityVariations(this.generateQuestEventKey(event))
        const total = (counters: QuestCounters) => keys.reduce((sum, key) => sum + (counters[key] ?? 0), 0)

        if (event.type === "level") {
            return { kind: "level", current: levelForXp(total(progress)), target: event.level }
        }
        return { kind: "count", current: total(progress) - total(baselineProgress), target: event.amount }
    }

    static isStepComplete(stepProgress: StepProgress){
        return stepProgress.current >= stepProgress.target
    }

    static getStepProgress(step: QuestStep, progress: QuestCounters, baselineProgress: QuestCounters): StepProgress{
        return this.getProgress(step.objective, progress, baselineProgress)
    }

    static parseQuestWriteEvents(events: QuestEvent[]): EventAction[] {
        return events.map(e => this.parseQuestWriteEvent(e))
    }

    static parseQuestWriteEvent(event: QuestEvent): EventAction {
        if (this.isWriteable(event)) {
            const eventKey = this.generateQuestEventKey(event)
            if(!event.rarityId || !eventKey)  return {action: "no-action"}

            return {
                action: "write",
                key: eventKey,
                amount: event.amount
            }
        }

        return {action: "no-action"}
    }

    static questBaseline(quest: Quest, progress: QuestCounters): QuestCounters {
        const keys = quest.steps
            .filter((step) => step.objective.type !== "level")
            .flatMap((step) => this.generateQuestKeyRarityVariations(this.generateQuestEventKey(step.objective)))
        return Object.fromEntries(keys.map((key) => [key, progress[key] ?? 0]))
    }

    static requirmentsMet(requirments: QuestEvent[], progress: QuestCounters): boolean {
        return requirments.every(r => this.isStepComplete(this.getProgress(r, progress)))
    }

    static objectivesMet(objectives: QuestEvent[], progress: QuestCounters, baselineProgress: QuestCounters): boolean {
        return objectives.every(o => this.isStepComplete(this.getProgress(o, progress, baselineProgress)))
    }

    static generateQuestEventKey(event: QuestEvent) : QuestKey {
        if(event.type == "craft"){
            return `c:${event.itemType == "equipment" ? event.equipmentId : event.resourceId}:${event?.rarityId ?? "*"}`
        }
        if(event.type == "gather"){
            return `g:${event.resourceId}:${event?.rarityId ?? "*"}`
        }
        if(event.type == "equip"){
            return `e:${event.equipmentId}:${event?.rarityId ?? "*"}`
        }
        if(event.type == "xp" || event.type == "level"){
            return `x:${event.categoryId}`
        }
        return `q:${event.questId}`
    }

    private static isWriteable(event: QuestEvent): event is WriteableEvent {
        return this.writeableEventTypes.has(event.type);
    }

    private static isQuestKeyWildCard(key: QuestKey){
        return key.at(-1) == "*"
    }

    private static generateQuestKeyRarityVariations(key: QuestKey): QuestKey[] {
        if(this.isQuestKeyWildCard(key)){
            return this.rarityIds.map(r => key.slice(0, -1) + r) as QuestKey[]
        }
        return [key]
    }
}

const after = (questId: QuestId): QuestRequirmentStep[] => [
    { id: `claim_${questId}`, name: "Complete the previous quest", requirment: { type: "quest", questId, amount: 1 } },
];

const MINING_SET = [
    "magmite_pickaxe",
    "magmite_lantern",
    "primal_leather_hood",
    "primal_leather_tunic",
    "primal_leather_pants",
    "primal_leather_gloves",
    "primal_leather_boots",
] as const satisfies readonly EquipmentId[];

const equipMiningSet = (rarityId: RarityId): QuestStep[] => MINING_SET.map((equipmentId) => ({
    id: `equip_${equipmentId}`,
    name: `Equip ${RARITIES[rarityId].name} ${EQUIPMENT[equipmentId].name}`,
    objective: { type: "equip", equipmentId, rarityId, amount: 1 },
}));

export const QUESTS = {
    first_swing: {
        id: "first_swing",
        name: "First Swing",
        description: "Every adventure starts with raw materials. Mine some iron and chop some pine.",
        steps: [
            { id: "mine_iron", name: "Mine 4 Common Iron", objective: { type: "gather", resourceId: "iron", rarityId: "common", amount: 4 } },
            { id: "chop_pine", name: "Chop 6 Common Pine Logs", objective: { type: "gather", resourceId: "pine_log", rarityId: "common", amount: 6 } },
        ],
        rewards: [
            { type: "gold", amount: 300 },
        ],
    },
    fire_and_timber: {
        id: "fire_and_timber",
        name: "Fire and Timber",
        description: "Turn your raw materials into something useful. Matching rarities craft together.",
        requirments: after("first_swing"),
        steps: [
            { id: "burn_coal", name: "Burn 2 Common Coal", objective: { type: "craft", itemType: "resource", resourceId: "coal", rarityId: "common", amount: 2 } },
            { id: "smith_bars", name: "Smith 2 Common Iron Bars", objective: { type: "craft", itemType: "resource", resourceId: "iron_bar", rarityId: "common", amount: 2 } },
            { id: "saw_planks", name: "Saw 2 Common Pine Planks", objective: { type: "craft", itemType: "resource", resourceId: "pine_planks", rarityId: "common", amount: 2 } },
        ],
        rewards: [
            { type: "gold", amount: 500 },
        ],
    },
    first_pickaxe: {
        id: "first_pickaxe",
        name: "Your First Pickaxe",
        description: "Put your bars and planks together and equip a proper tool.",
        requirments: after("fire_and_timber"),
        steps: [
            { id: "craft_pickaxe", name: "Craft an Iron Pickaxe", objective: { type: "craft", itemType: "equipment", equipmentId: "iron_pickaxe", amount: 1 } },
            { id: "equip_pickaxe", name: "Equip an Iron Pickaxe", objective: { type: "equip", equipmentId: "iron_pickaxe", amount: 1 } },
        ],
        rewards: [
            { type: "gold", amount: 1000 },
            { type: "equipment", equipmentId: "iron_lantern", rarityId: "common", amount: 1 },
        ],
    },
    tools_of_the_trade: {
        id: "tools_of_the_trade",
        name: "Tools of the Trade",
        description: "Light your way underground and forge an axe for the forest.",
        requirments: after("first_pickaxe"),
        steps: [
            { id: "equip_lantern", name: "Equip an Iron Lantern", objective: { type: "equip", equipmentId: "iron_lantern", amount: 1 } },
            { id: "craft_axe", name: "Craft an Iron Axe", objective: { type: "craft", itemType: "equipment", equipmentId: "iron_axe", amount: 1 } },
            { id: "equip_axe", name: "Equip an Iron Axe", objective: { type: "equip", equipmentId: "iron_axe", amount: 1 } },
            { id: "mining_5", name: "Reach Mining Lv 5", objective: { type: "level", categoryId: "mining", level: 5 } },
        ],
        rewards: [
            { type: "gold", amount: 1500 },
            { type: "xp", categoryId: "logging", amount: 500 },
        ],
    },
    forager_and_hunter: {
        id: "forager_and_hunter",
        name: "Forager and Hunter",
        description: "There's more out there than ore and wood. Try your hand at foraging and hunting.",
        requirments: after("tools_of_the_trade"),
        steps: [
            { id: "gather_jute", name: "Gather 10 Common Jute", objective: { type: "gather", resourceId: "jute", rarityId: "common", amount: 10 } },
            { id: "hunt_rabbits", name: "Hunt 10 Common Rabbit Hides", objective: { type: "gather", resourceId: "rabbit_hide", rarityId: "common", amount: 10 } },
            { id: "craft_sickle", name: "Craft an Iron Sickle", objective: { type: "craft", itemType: "equipment", equipmentId: "iron_sickle", amount: 1 } },
            { id: "craft_spear", name: "Craft an Iron Spear", objective: { type: "craft", itemType: "equipment", equipmentId: "iron_spear", amount: 1 } },
        ],
        rewards: [
            { type: "gold", amount: 2000 },
            { type: "equipment", equipmentId: "iron_shears", rarityId: "common", amount: 1 },
            { type: "equipment", equipmentId: "iron_skinning_knife", rarityId: "common", amount: 1 },
        ],
    },
    needle_and_hide: {
        id: "needle_and_hide",
        name: "Needle and Hide",
        description: "Weave cloth and tan leather into gear that helps you work.",
        requirments: after("forager_and_hunter"),
        steps: [
            { id: "weave_cloth", name: "Weave 4 Common Jute Cloth", objective: { type: "craft", itemType: "resource", resourceId: "jute_cloth", rarityId: "common", amount: 4 } },
            { id: "tan_leather", name: "Tan 4 Common Rough Leather", objective: { type: "craft", itemType: "resource", resourceId: "rough_leather", rarityId: "common", amount: 4 } },
            { id: "craft_gloves", name: "Craft Jute Gloves", objective: { type: "craft", itemType: "equipment", equipmentId: "jute_gloves", amount: 1 } },
            { id: "craft_hood", name: "Craft a Rough Leather Hood", objective: { type: "craft", itemType: "equipment", equipmentId: "rough_leather_hood", amount: 1 } },
            { id: "equip_hood", name: "Equip a Rough Leather Hood", objective: { type: "equip", equipmentId: "rough_leather_hood", amount: 1 } },
        ],
        rewards: [
            { type: "gold", amount: 3000 },
            { type: "equipment", equipmentId: "jute_hat", rarityId: "uncommon", amount: 1 },
        ],
    },
    deeper_veins: {
        id: "deeper_veins",
        name: "Deeper Veins",
        description: "Grow strong enough to break into cobalt and smelt it into bars.",
        requirments: after("needle_and_hide"),
        steps: [
            { id: "mining_10", name: "Reach Mining Lv 10", objective: { type: "level", categoryId: "mining", level: 10 } },
            { id: "smithing_10", name: "Reach Smithing Lv 10", objective: { type: "level", categoryId: "smithing", level: 10 } },
            { id: "mine_cobalt", name: "Mine 40 Cobalt", objective: { type: "gather", resourceId: "cobalt", amount: 40 } },
            { id: "smith_cobalt_bars", name: "Smith 10 Common Cobalt Bars", objective: { type: "craft", itemType: "resource", resourceId: "cobalt_bar", rarityId: "common", amount: 10 } },
        ],
        rewards: [
            { type: "gold", amount: 5000 },
            { type: "equipment", equipmentId: "cobalt_pickaxe", rarityId: "uncommon", amount: 1 },
        ],
    },
    branching_out: {
        id: "branching_out",
        name: "Branching Out",
        description: "A well-rounded adventurer is a well-equipped one. Level up your other gathering skills.",
        requirments: after("deeper_veins"),
        steps: [
            { id: "mining_15", name: "Reach Mining Lv 15", objective: { type: "level", categoryId: "mining", level: 15 } },
            { id: "logging_10", name: "Reach Logging Lv 10", objective: { type: "level", categoryId: "logging", level: 10 } },
            { id: "foraging_10", name: "Reach Foraging Lv 10", objective: { type: "level", categoryId: "foraging", level: 10 } },
            { id: "hunting_10", name: "Reach Hunting Lv 10", objective: { type: "level", categoryId: "hunting", level: 10 } },
        ],
        rewards: [
            { type: "gold", amount: 7500 },
            { type: "equipment", equipmentId: "cobalt_axe", rarityId: "uncommon", amount: 1 },
        ],
    },
    lucky_strike: {
        id: "lucky_strike",
        name: "Lucky Strike",
        description: "Better gear means better finds. Dig up some rare cobalt.",
        requirments: after("branching_out"),
        steps: [
            { id: "mining_20", name: "Reach Mining Lv 20", objective: { type: "level", categoryId: "mining", level: 20 } },
            { id: "mine_rare_cobalt", name: "Mine 3 Rare Cobalt", objective: { type: "gather", resourceId: "cobalt", rarityId: "rare", amount: 3 } },
        ],
        rewards: [
            { type: "gold", amount: 10000 },
            { type: "equipment", equipmentId: "cobalt_lantern", rarityId: "rare", amount: 1 },
        ],
    },
    into_the_dark: {
        id: "into_the_dark",
        name: "Into the Dark",
        description: "Push deeper into the mountain and start mining obsidian.",
        requirments: after("lucky_strike"),
        steps: [
            { id: "mining_25", name: "Reach Mining Lv 25", objective: { type: "level", categoryId: "mining", level: 25 } },
            { id: "mine_obsidian", name: "Mine 100 Obsidian", objective: { type: "gather", resourceId: "obsidian", amount: 100 } },
        ],
        rewards: [
            { type: "gold", amount: 12500 },
            { type: "equipment", equipmentId: "obsidian_pickaxe", rarityId: "uncommon", amount: 1 },
        ],
    },
    master_of_the_forge: {
        id: "master_of_the_forge",
        name: "Master of the Forge",
        description: "Strong tools need skilled hands. Train your smithing and tooling alongside your mining.",
        requirments: after("into_the_dark"),
        steps: [
            { id: "mining_35", name: "Reach Mining Lv 35", objective: { type: "level", categoryId: "mining", level: 35 } },
            { id: "smithing_25", name: "Reach Smithing Lv 25", objective: { type: "level", categoryId: "smithing", level: 25 } },
            { id: "tooling_10", name: "Reach Tooling Lv 10", objective: { type: "level", categoryId: "tooling", level: 10 } },
        ],
        rewards: [
            { type: "gold", amount: 15000 },
            { type: "equipment", equipmentId: "obsidian_lantern", rarityId: "rare", amount: 1 },
        ],
    },
    heart_of_the_mountain: {
        id: "heart_of_the_mountain",
        name: "Heart of the Mountain",
        description: "Reach the rhodonite seams and prove your luck with rare obsidian.",
        requirments: after("master_of_the_forge"),
        steps: [
            { id: "mining_45", name: "Reach Mining Lv 45", objective: { type: "level", categoryId: "mining", level: 45 } },
            { id: "mine_rhodonite", name: "Mine 250 Rhodonite", objective: { type: "gather", resourceId: "rhodonite", amount: 250 } },
            { id: "mine_rare_obsidian", name: "Mine 5 Rare Obsidian", objective: { type: "gather", resourceId: "obsidian", rarityId: "rare", amount: 5 } },
        ],
        rewards: [
            { type: "gold", amount: 20000 },
            { type: "equipment", equipmentId: "rhodonite_pickaxe", rarityId: "rare", amount: 1 },
        ],
    },
    glittering_depths: {
        id: "glittering_depths",
        name: "Glittering Depths",
        description: "Rare rhodonite glitters in the deep. Keep your logging sharp along the way.",
        requirments: after("heart_of_the_mountain"),
        steps: [
            { id: "mining_55", name: "Reach Mining Lv 55", objective: { type: "level", categoryId: "mining", level: 55 } },
            { id: "logging_25", name: "Reach Logging Lv 25", objective: { type: "level", categoryId: "logging", level: 25 } },
            { id: "mine_rare_rhodonite", name: "Mine 10 Rare Rhodonite", objective: { type: "gather", resourceId: "rhodonite", rarityId: "rare", amount: 10 } },
        ],
        rewards: [
            { type: "gold", amount: 25000 },
            { type: "equipment", equipmentId: "rhodonite_lantern", rarityId: "rare", amount: 1 },
        ],
    },
    the_last_vein: {
        id: "the_last_vein",
        name: "The Last Vein",
        description: "Only the luckiest miners find epic rhodonite. The magmite depths are close.",
        requirments: after("glittering_depths"),
        steps: [
            { id: "mining_62", name: "Reach Mining Lv 62", objective: { type: "level", categoryId: "mining", level: 62 } },
            { id: "mine_epic_rhodonite", name: "Mine 1 Epic Rhodonite", objective: { type: "gather", resourceId: "rhodonite", rarityId: "epic", amount: 1 } },
        ],
        rewards: [
            { type: "gold", amount: 30000 },
            { type: "equipment", equipmentId: "rhodonite_pickaxe", rarityId: "epic", amount: 1 },
        ],
    },
    master_miner: {
        id: "master_miner",
        name: "Master Miner",
        description: "Reach the very bottom of the mountain and claim the tools of a master.",
        requirments: after("the_last_vein"),
        steps: [
            { id: "mining_70", name: "Reach Mining Lv 70", objective: { type: "level", categoryId: "mining", level: 70 } },
        ],
        rewards: [
            { type: "gold", amount: 100000 },
            { type: "equipment", equipmentId: "magmite_pickaxe", rarityId: "epic", amount: 1 },
            { type: "equipment", equipmentId: "magmite_lantern", rarityId: "epic", amount: 1 },
        ],
    },
    forged_in_legend: {
        id: "forged_in_legend",
        name: "Forged in Legend",
        description: "A tool worthy of legend. Craft a Legendary Magmite Pickaxe.",
        requirments: after("master_miner"),
        steps: [
            { id: "craft_legendary_pickaxe", name: "Craft a Legendary Magmite Pickaxe", objective: { type: "craft", itemType: "equipment", equipmentId: "magmite_pickaxe", rarityId: "legendary", amount: 1 } },
        ],
        rewards: [
            { type: "gold", amount: 750_000 },
            { type: "resource", resourceId: "magmite_bar", rarityId: "legendary", amount: 2 },
            { type: "resource", resourceId: "ash_planks", rarityId: "legendary", amount: 2 },
        ],
    },
    epic_outfitter: {
        id: "epic_outfitter",
        name: "Epic Outfitter",
        description: "Gear up from head to toe. Equip a full set of Epic mining gear.",
        requirments: after("forged_in_legend"),
        steps: equipMiningSet("epic"),
        rewards: [
            { type: "gold", amount: 50_000 },
            { type: "resource", resourceId: "magmite_bar", rarityId: "legendary", amount: 2 },
            { type: "resource", resourceId: "primal_leather", rarityId: "legendary", amount: 2 },
        ],
    },
    legendary_outfitter: {
        id: "legendary_outfitter",
        name: "Legendary Outfitter",
        description: "Only legends dress like this. Equip a full set of Legendary mining gear.",
        requirments: after("epic_outfitter"),
        steps: equipMiningSet("legendary"),
        rewards: [
            { type: "gold", amount: 750_000 },
            { type: "resource", resourceId: "magmite_bar", rarityId: "mythical", amount: 2 },
            { type: "resource", resourceId: "primal_leather", rarityId: "mythical", amount: 2 },
        ],
    },
    mythical_outfitter: {
        id: "mythical_outfitter",
        name: "Mythical Outfitter",
        description: "The stuff of myth. Equip a full set of Mythical mining gear.",
        requirments: after("legendary_outfitter"),
        steps: equipMiningSet("mythical"),
        rewards: [
            { type: "gold", amount: 10_000_000 },
            { type: "resource", resourceId: "magmite_bar", rarityId: "mythical", amount: 2 },
            { type: "resource", resourceId: "primal_leather", rarityId: "mythical", amount: 2 },
        ],
    },
} satisfies Record<QuestId, Quest>;
