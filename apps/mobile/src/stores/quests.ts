import { createStore } from "@/lib/store";
import { request } from "@/lib/api-service-layer/util";
import type { QuestProgress } from "@idlerpg/shared";
import { inventoryStore } from "./inventory";
import type { APIGetQuestReturn } from "@idlerpg/shared";
import { refresh } from "./refresh";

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
    } catch (error) {
        questStore.setState({ status: "error" });
        throw error;
    }
};

export const claimQuest = async (questId: string) => {
    questStore.setState({ claimingId: questId });
    try {
        const result = await request("/gamedata/quests/claim", { method: "POST", body: JSON.stringify({ questId }) });
        refresh("inventory", "quests", "progress")
    } finally {
        questStore.setState({ claimingId: null });
    }
};
