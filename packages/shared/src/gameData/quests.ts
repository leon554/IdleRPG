import type { EquipmentId } from "./equipment/index.js";
import type { RECIPES } from "./recipes.js";
import type { ResourceId } from "./resources.js";

export type QuestObjective =
    | { type: "gather"; resource: ResourceId; amount: number }
    | { type: "craft"; recipe: keyof typeof RECIPES; amount: number }
    | { type: "equip"; equipment: EquipmentId; amount: number };

export type QuestStepDef = {
    id: string;
    name: string;
    objective: QuestObjective;
};

export type QuestDef = {
    name: string;
    description: string;
    steps: QuestStepDef[];
    reward: { gold: number };
};

export type QuestEvent =
    | { type: "gather"; resourceId: string; amount: number }
    | { type: "craft"; recipeId: string; amount: number }
    | { type: "equip"; equipmentId: string; amount: number };

export const QUESTS = {
    getting_started: {
        name: "Getting Started",
        description: "Gather, smelt and craft your way to your first Iron Pickaxe.",
        steps: [
            { id: "mine_iron", name: "Mine 4 Iron at an Iron Vein", objective: { type: "gather", resource: "iron", amount: 4 } },
            { id: "chop_pine", name: "Chop 6 Pine Logs at a Pine Tree", objective: { type: "gather", resource: "pine_log", amount: 6 } },
            { id: "burn_coal", name: "Burn 2 Pine Coal", objective: { type: "craft", recipe: "pine_coal", amount: 2 } },
            { id: "smith_bars", name: "Smith 2 Iron Bars", objective: { type: "craft", recipe: "iron_bar", amount: 2 } },
            { id: "saw_planks", name: "Saw 2 Pine Planks", objective: { type: "craft", recipe: "pine_planks", amount: 2 } },
            { id: "craft_pickaxe", name: "Craft an Iron Pickaxe", objective: { type: "craft", recipe: "iron_pickaxe", amount: 1 } },
            { id: "equip_pickaxe", name: "Equip your Iron Pickaxe", objective: { type: "equip", equipment: "iron_pickaxe", amount: 1 } },
        ],
        reward: { gold: 1000 },
    },
} satisfies Record<string, QuestDef>;

export type QuestId = keyof typeof QUESTS;

export const isQuestId = (id: string): id is QuestId => Object.hasOwn(QUESTS, id);

export const objectiveMatches = (objective: QuestObjective, event: QuestEvent): boolean => {
    if (objective.type === "gather") return event.type === "gather" && event.resourceId === objective.resource;
    if (objective.type === "craft") return event.type === "craft" && event.recipeId === objective.recipe;
    return event.type === "equip" && event.equipmentId === objective.equipment;
};

export const stepProgress = (step: QuestStepDef, progress: Partial<Record<string, number>>) =>
    Math.min(progress[step.id] ?? 0, step.objective.amount);

export const isStepComplete = (step: QuestStepDef, progress: Partial<Record<string, number>>) =>
    stepProgress(step, progress) >= step.objective.amount;

export const isQuestComplete = (quest: QuestDef, progress: Partial<Record<string, number>>) =>
    quest.steps.every((step) => isStepComplete(step, progress));
