import { createStore } from "@/lib/store";
import { request } from "@/lib/api-service-layer/util";
import type { CategoryProgress } from "@idlerpg/shared";

type ProgressState = {
    progress: Partial<Record<string, CategoryProgress>>;
    status: "idle" | "loading" | "ready" | "error";
};

export const progressStore = createStore<ProgressState>({ progress: {}, status: "idle" });

export const loadProgress = async () => {
    if (progressStore.getState().status !== "ready") progressStore.setState({ status: "loading" });
    try {
        const rows = await request<CategoryProgress[]>("/gamedata/progress");
        const progress = Object.fromEntries(rows.map((p) => [p.categoryId, p]));
        progressStore.setState({ progress, status: "ready" });
    } catch (error) {
        progressStore.setState({ status: "error" });
        throw error;
    }
};

export const addManualProgressLoadData = (progress: CategoryProgress[]) => {
    const progressParsed = Object.fromEntries(progress.map((p) => [p.categoryId, p]));
    progressStore.setState({ progress: progressParsed, status: "ready" });
}

type ProgressMap = ProgressState["progress"];

export const levelOf = (progress: ProgressMap, categoryId: string) => progress[categoryId]?.level ?? 1;

export const totalLevel = (progress: ProgressMap, categoryIds: readonly string[]) =>
    categoryIds.reduce((sum, id) => sum + levelOf(progress, id), 0);
