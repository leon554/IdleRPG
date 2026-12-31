import { createStore } from "@/lib/store";
import { request } from "@/lib/api-service-layer/util";
import type { CategoryProgress, PlayerProgress } from "@idlerpg/shared";

type ProgressMap = Partial<Record<string, CategoryProgress>>;
type LoadStatus = "idle" | "loading" | "ready" | "error";

type ProgressState = {
    progress: ProgressMap;
    status: LoadStatus;
    selectedUserId: string | null;
    selectedUserProgress: ProgressMap;
    selectedUserQuestsCompleted: number;
    selectedUserStatus: LoadStatus;
};

export const progressStore = createStore<ProgressState>({
    progress: {},
    status: "idle",
    selectedUserId: null,
    selectedUserProgress: {},
    selectedUserQuestsCompleted: 0,
    selectedUserStatus: "idle",
});

const toProgressMap = (rows: CategoryProgress[]): ProgressMap => Object.fromEntries(rows.map((p) => [p.categoryId, p]));

let lastTicket = 0;
let appliedTicket = 0;

export const loadProgress = async () => {
    const ticket = ++lastTicket;
    const isStale = () => ticket < appliedTicket;
    if (progressStore.getState().status !== "ready") progressStore.setState({ status: "loading" });
    try {
        const rows = await request<CategoryProgress[]>("/gamedata/progress");
        if (isStale()) return;
        appliedTicket = ticket;
        progressStore.setState({ progress: toProgressMap(rows), status: "ready" });
    } catch (error) {
        if (isStale()) return;
        progressStore.setState({ status: "error" });
        throw error;
    }
};

export const loadSelectedUserProgress = async (userId: string) => {
    progressStore.setState({ selectedUserId: userId, selectedUserProgress: {}, selectedUserQuestsCompleted: 0, selectedUserStatus: "loading" });
    const isStale = () => progressStore.getState().selectedUserId !== userId;

    try {
        const { progress, questsCompleted } = await request<PlayerProgress>(`/gamedata/progress/user`, { method: "POST", body: JSON.stringify({ userId }) });
        if (isStale()) return;
        progressStore.setState({ selectedUserProgress: toProgressMap(progress), selectedUserQuestsCompleted: questsCompleted, selectedUserStatus: "ready" });
    } catch (error) {
        if (isStale()) return;
        progressStore.setState({ selectedUserStatus: "error" });
        throw error;
    }
};

export const addManualProgressLoadData = (progress: CategoryProgress[]) => {
    appliedTicket = ++lastTicket;
    progressStore.setState({ progress: toProgressMap(progress), status: "ready" });
};

export const levelOf = (progress: ProgressMap, categoryId: string) => progress[categoryId]?.level ?? 1;

export const totalLevel = (progress: ProgressMap, categoryIds: readonly string[]) =>
    categoryIds.reduce((sum, id) => sum + levelOf(progress, id), 0);
