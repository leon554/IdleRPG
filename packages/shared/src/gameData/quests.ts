import type { CategoryId } from "./categories.js";
import type { EquipmentId } from "./equipment/index.js";
import { RARITIES, RARITY_LIST, type RarityId } from "./rarities.js";
import type { ResourceId } from "./resources.js";

export type QuestEvent =
    | { type: "gather"; resourceId: ResourceId; amount: number; rarityId?: RarityId }
    | { type: "equip"; equipmentId: EquipmentId; amount: number; rarityId?: RarityId }
    | { type: "craft"; itemType: "resource"; resourceId: ResourceId ; amount: number; rarityId?: RarityId }
    | { type: "craft"; itemType: "equipment"; equipmentId: EquipmentId ; amount: number; rarityId?: RarityId }
    | { type: "xp"; categoryId: CategoryId; amount: number }
    | { type: "quest"; questId: QuestId; amount: number }

const WRITEABLE_TYPES = ["gather", "equip", "craft"] as const;
type WriteableType = (typeof WRITEABLE_TYPES)[number];
type WriteableEvent = Extract<QuestEvent, { type: WriteableType }>;

export const QUEST_IDS = ["getting_started", "tools_of_the_trade"] as const;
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
    completedAt: string | null;
    claimedAt: string | null;
};

export type APIGetQuestReturn = {
    quests: QuestRow[],
    userProgress: QuestCounters
}

export type EventAction = {action: "wrtie", key: QuestKey, amount: number} | {action: "update"} | {action: "no-action"}
export type StepProgress = {progressValue: number, baselineProgressValue: number, targetValue: number}

export class QuestUtils {
    private constructor() {} 

    private static writeableEventTypes: ReadonlySet<string> = new Set(WRITEABLE_TYPES);

    static isStepComplete(stepProgress: StepProgress){
        return (stepProgress.progressValue - stepProgress.baselineProgressValue) >= stepProgress.targetValue
    }

    static getStepProgress(step: QuestStep, progress: QuestCounters, baselineProgress: QuestCounters): StepProgress{
        const keys = this.generateQuestKeyRarityVariations(this.generateQuestEventKey(step.objective))
        const progressValue = keys.reduce((a, c) => a + (progress[c] ?? 0), 0)
        const baselineProgressValue = keys.reduce((a, c) => a + (baselineProgress[c] ?? 0), 0)
        return {progressValue, baselineProgressValue, targetValue: step.objective.amount}
    }

    static parseQuestWriteEvents(events: QuestEvent[]): EventAction[] {
        return events.map(e => this.parseQuestWriteEvent(e))
    }

    static parseQuestWriteEvent(event: QuestEvent): EventAction {
        if (this.isWriteable(event)) {
            const eventKey = this.generateQuestEventKey(event)
            if(!event.rarityId || !eventKey)  return {action: "no-action"}

            return {
                action: "wrtie",
                key: eventKey,
                amount: event.amount
            }
        }

        return {action: "update"}
    }

    static requirmentsMet(requirments: QuestEvent[], progress: QuestCounters): boolean {
        return requirments.every(r => {
            const keys = this.generateQuestKeyRarityVariations(this.generateQuestEventKey(r))
            const progresValue = keys.reduce((a, c) => a + (progress[c] ?? 0), 0)
            return progresValue >= r.amount
        })
    }

    static objectivesMet(objectives: QuestEvent[], progress: QuestCounters, baselineProgress: QuestCounters): boolean {
        return objectives.every(s => {
            const keys = this.generateQuestKeyRarityVariations(this.generateQuestEventKey(s))
            const progresValue = keys.reduce((a, c) => a + (progress[c] ?? 0), 0)
            const baslienProgresValue = keys.reduce((a, c) => a + (baselineProgress[c] ?? 0), 0)
            return (progresValue - baslienProgresValue) >= s.amount
        })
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
        if(event.type == "xp"){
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
            const rarities = Object.keys(RARITIES)
            return rarities.map(r => key.slice(0, -1) + r) as QuestKey[]
        }
        return [key]
    }
}

export const QUESTS = {
    getting_started: {
        id: "getting_started",
        name: "Getting Started",
        description: "Gather, smelt and craft your way to your first Iron Pickaxe.",
        requirments: [] as QuestRequirmentStep[],
        steps: [
            { id: "mine_iron", name: "Mine 4 Iron at an Iron Vein", objective: { type: "gather", resourceId: "iron", amount: 4 } },
            { id: "chop_pine", name: "Chop 6 Pine Logs at a Pine Tree", objective: { type: "gather", resourceId: "pine_log", amount: 6 } },
            { id: "burn_coal", name: "Burn 2 Pine Coal", objective: { type: "craft", itemType: "resource", resourceId: "coal", amount: 2 } },
            { id: "smith_bars", name: "Smith 2 Iron Bars", objective: { type: "craft", itemType: "resource", resourceId: "iron_bar", amount: 2 } },
            { id: "saw_planks", name: "Saw 2 Pine Planks", objective: { type: "craft", itemType: "resource", resourceId: "pine_planks", amount: 2 } },
            { id: "craft_pickaxe", name: "Craft an Iron Pickaxe", objective: { type: "craft", itemType: "equipment", equipmentId: "iron_pickaxe", amount: 1 } },
            { id: "equip_pickaxe", name: "Equip your Iron Pickaxe", objective: { type: "equip", equipmentId: "iron_pickaxe", amount: 1 } },
        ],
        rewards: [
            {type: "gold", amount: 1000}
        ] as QuestReward[],
    },
    tools_of_the_trade: {
        id: "tools_of_the_trade",
        name: "Tools of the Trade",
        description: "Put your new pickaxe to work and forge your first axe.",
        requirments: [
            { id: "claim_getting_started", name: "Complete Getting Started", requirment: { type: "quest", questId: "getting_started", amount: 1 } },
        ] as QuestRequirmentStep[],
        steps: [
            { id: "mine_iron", name: "Mine 10 Iron at an Iron Vein", objective: { type: "gather", resourceId: "iron", amount: 10 } },
            { id: "chop_pine", name: "Chop 10 Pine Logs at a Pine Tree", objective: { type: "gather", resourceId: "pine_log", amount: 10 } },
            { id: "smith_bars", name: "Smith 4 Iron Bars", objective: { type: "craft", itemType: "resource", resourceId: "iron_bar", amount: 4 } },
            { id: "craft_axe", name: "Craft an Iron Axe", objective: { type: "craft", itemType: "equipment", equipmentId: "iron_axe", amount: 1 } },
        ],
        rewards: [
            { type: "gold", amount: 500 },
            { type: "resource", resourceId: "iron_bar", rarityId: "uncommon", amount: 5 },
            { type: "equipment", equipmentId: "iron_axe", rarityId: "uncommon", amount: 1 },
            { type: "xp", categoryId: "mining", amount: 300 },
        ] as QuestReward[],
    },
} satisfies Record<QuestId, Quest>;





