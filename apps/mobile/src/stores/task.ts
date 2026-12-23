import { createStore } from "@/lib/store";
import { request } from "@/lib/api-service-layer/util";
import { isApiError } from "@/lib/api-service-layer/errors";
import type { ActiveTask, RecipeInput, ClaimResult, ClaimData } from "@idlerpg/shared";
import { refresh } from "./refresh";
import { addManualStatsLoadData } from "./stats";
import { addManualInventoryLoadData } from "./inventory";
import { addManualProgressLoadData } from "./progress";
import { addManualQuestLoadData } from "./quests";

type TaskState = {
    activeTask: ActiveTask | null;
    status: "idle" | "loading" | "ready" | "error";
    starting: boolean; 
}

export const taskStore = createStore<TaskState>({ activeTask: null, status: "idle", starting: false });

export const loadActiveTask = async () => {
    if (taskStore.getState().status !== "ready") taskStore.setState({ status: "loading" });
    try {
        const task = await request<ActiveTask>("/gamedata/tasks/active-task");
        taskStore.setState({ activeTask: parseDates(task), status: "ready" });
    } catch (error) {
        if (isApiError(error, "no_active_task")) {
            taskStore.setState({ activeTask: null, status: "ready" });
            return;
        }
        taskStore.setState({ status: "error" });
        throw error;
    }
};

export const addManualTaskLoadData = (task: ActiveTask | null) => {
    taskStore.setState({ activeTask: task ? parseDates(task) : null, status: "ready" });
}

type StartedTask = { craftCount: number | null; claim: ClaimData | null };

const startTask = async (path: string, body: object): Promise<StartedTask> => {
    taskStore.setState({ starting: true });
    try {
        const started = await request<StartedTask>(path, { method: "POST", body: JSON.stringify(body) });
        await refresh("task", "inventory", "progress", "quests");
        return started;
    } catch (error) {
        if (isApiError(error, "task_already_active")) await loadActiveTask().catch(() => {});
        if (isApiError(error, "inventory_full")) await refresh("task", "inventory", "progress", "quests").catch(() => {});
        throw error; 
    } finally {
        taskStore.setState({ starting: false, status: "ready"});
    }
};

export const startGatherTask = (gatheringGroupId: string, actionIds: string[]) =>
    startTask("/gamedata/tasks/gather", { gatheringGroupId, actionIds });

export const startCraftTask = (recipeId: string, craftCount: number, actionIds: string[], inputs: RecipeInput[]) =>
    startTask("/gamedata/tasks/craft", { recipeId, craftCount, actionIds, inputs });


export const claimTask = async (): Promise<ClaimData> => {
    taskStore.setState({ status: "loading" });
    try {
        const result = await request<ClaimResult>("/gamedata/tasks/claim", { method: "POST" });
        
        addManualTaskLoadData(result.activeTask)
        addManualStatsLoadData(result.stats)
        addManualInventoryLoadData(result.inventory)
        addManualProgressLoadData(result.progress)
        addManualQuestLoadData(result.quests)

        return result.claimResult;
    } finally {
        taskStore.setState({ status: "ready" });
    }
};

export const stopTask = async (): Promise<ClaimData | null> => {
    taskStore.setState({ status: "loading" });
    try {
        const result = await request<ClaimData | null>("/gamedata/tasks/stop-task", { method: "POST" });
        await refresh("task", "stats", "inventory", "progress", "quests");
        return result;
    } finally {
        taskStore.setState({ status: "ready" });
    }
};

export function unclaimedCraftUse(task: ActiveTask | null, now: number, resourceId: string, rarityId: string): number {
    if (!task || task.taskType !== "crafting") return 0;
    const usesStack = task.inputs.some((i) => i.resourceId === resourceId && i.rarityId === rarityId);
    const required = task.requiredResources.find((r) => r.resourceId === resourceId);
    if (!usesStack || !required) return 0;

    const cycles = Math.floor(Math.max(0, now - task.lastClaimedAt.getTime()) / task.cycleMs);
    const craftsLeft = Math.max(0, (task.craftCount ?? 0) - task.completedCount);
    return Math.min(cycles, craftsLeft) * required.amount;
}

const parseDates = (task: ActiveTask): ActiveTask => ({
    ...task,
    startTime: new Date(task.startTime),
    lastClaimedAt: new Date(task.lastClaimedAt),
});
