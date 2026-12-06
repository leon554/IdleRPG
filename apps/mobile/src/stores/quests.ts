import { createStore } from "@/lib/store";
import { request } from "@/lib/api-service-layer/util";
import type { ClaimQuestResult, QuestProgress } from "@idlerpg/shared";
import { inventoryStore } from "./inventory";

type QuestState = {
    quests: QuestProgress[];
    status: "idle" | "loading" | "ready" | "error";
    claimingId: string | null;
};

export const questStore = createStore<QuestState>({ quests: [], status: "idle", claimingId: null });

export const loadQuests = async () => {
    if (questStore.getState().status !== "ready") questStore.setState({ status: "loading" });
    try {
        const quests = await request<QuestProgress[]>("/gamedata/quests");
        questStore.setState({ quests, status: "ready" });
    } catch (error) {
        questStore.setState({ status: "error" });
        throw error;
    }
};

export const claimQuest = async (questId: string): Promise<ClaimQuestResult> => {
    questStore.setState({ claimingId: questId });
    try {
        const result = await request<ClaimQuestResult>("/gamedata/quests/claim", { method: "POST", body: JSON.stringify({ questId }) });
        questStore.setState({ quests: result.quests });
        inventoryStore.setState((s) => (s.inventory ? { inventory: { ...s.inventory, gold: result.gold } } : {}));
        return result;
    } finally {
        questStore.setState({ claimingId: null });
    }
};
