import type { CategoryId } from "./categories.js";
import type { EquipmentId } from "./equipment/index.js";
import { levelForXp } from "./progression.js";
import { RARITY_LIST, type RarityId } from "./rarities.js";
import type { ResourceId } from "./resources.js";
import { QUEST_DEFS, type QuestId } from "./questData.js";

export type { QuestId };

export type QuestEventOf<Q extends string> =
    | { type: "gather"; resourceId: ResourceId; amount: number; rarityId?: RarityId }
    | { type: "equip"; equipmentId: EquipmentId; amount: number; rarityId?: RarityId }
    | { type: "craft"; itemType: "resource"; resourceId: ResourceId ; amount: number; rarityId?: RarityId }
    | { type: "craft"; itemType: "equipment"; equipmentId: EquipmentId ; amount: number; rarityId?: RarityId }
    | { type: "xp"; categoryId: CategoryId; amount: number }
    | { type: "level"; categoryId: CategoryId; level: number }
    | { type: "quest"; questId: Q; amount: number }

export type QuestEvent = QuestEventOf<QuestId>;

const WRITEABLE_TYPES = ["gather", "equip", "craft"] as const;
type WriteableType = (typeof WRITEABLE_TYPES)[number];
type WriteableEvent = Extract<QuestEvent, { type: WriteableType }>;

export type QuestCounters = Partial<Record<QuestKey, number>>;

export type QuestStep<Q extends string = QuestId> = {
    id: string;
    name: string;
    objective: QuestEventOf<Q>;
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
    id: QuestId
    name: string;
    description: string;
    steps: QuestStep[];
    requirments?: QuestRequirmentStep[];
    rewards: QuestReward[];
};

export type QuestRow = {
    userId: string;
    questId: QuestId;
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

export const QUESTS: Record<QuestId, Quest> = QUEST_DEFS;

const QUEST_IDS = Object.keys(QUESTS) as QuestId[];

export const QUEST_COUNT = QUEST_IDS.length;

export const completedQuestCount = (progress: QuestCounters): number =>
    QUEST_IDS.filter((questId) => (progress[`q:${questId}`] ?? 0) > 0).length;

export const isQuestId = (id: string): id is QuestId => Object.hasOwn(QUESTS, id);
