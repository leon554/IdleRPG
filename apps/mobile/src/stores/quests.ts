import { createStore } from "@/lib/store";
import { request } from "@/lib/api-service-layer/util";
import type { APIGetQuestReturn } from "@idlerpg/shared";
import { refresh } from "./refresh";
import { loadNotifications } from "./notifications";

type QuestState = {
    quests: APIGetQuestReturn | null;
    status: "idle" | "loading" | "ready" | "error";
    claimingId: string | null;
};

export const questStore = createStore<QuestState>({ quests: null, status: "idle", claimingId: null });

export const loadQuests = async () => {
    if (questStore.getState().status !== "ready") questStore.setState({ status: "loading" });
    try {
        const quests = await request<APIGetQuestReturn>("/gamedata/quests");
        questStore.setState({ quests, status: "ready" });
        loadNotifications().catch(() => {});
    } catch (error) {
        questStore.setState({ status: "error" });
        throw error;
    }
};

export const addManualQuestLoadData = (questData: APIGetQuestReturn) => {
    questStore.setState({ quests: questData, status: "ready" });
    loadNotifications().catch(() => {});
}

export const claimQuest = async (questId: string) => {
    questStore.setState({ claimingId: questId });
    try {
        await request("/gamedata/quests/claim", { method: "POST", body: JSON.stringify({ questId }) });
        await refresh("inventory", "quests", "progress");
    } finally {
        questStore.setState({ claimingId: null });
    }
};
