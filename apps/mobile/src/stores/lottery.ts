import { createStore } from "@/lib/store";
import { request } from "@/lib/api-service-layer/util";
import type { APIGetLotteryReturn } from "@idlerpg/shared";
import { refresh } from "./refresh";

type LotteryState = {
    lottery: APIGetLotteryReturn | null;
    status: "idle" | "loading" | "ready" | "error";
    buying: boolean;
};

export const lotteryStore = createStore<LotteryState>({ lottery: null, status: "idle", buying: false });

const parseDates = ({ current, history }: APIGetLotteryReturn): APIGetLotteryReturn => ({
    current: current && { ...current, drawTime: new Date(current.drawTime) },
    history: history.map((result) => ({ ...result, drawnAt: new Date(result.drawnAt) })),
});

export const loadLottery = async () => {
    if (lotteryStore.getState().status !== "ready") lotteryStore.setState({ status: "loading" });
    try {
        const lottery = await request<APIGetLotteryReturn>("/gamedata/lottery");
        lotteryStore.setState({ lottery: parseDates(lottery), status: "ready" });
    } catch (error) {
        lotteryStore.setState({ status: "error" });
        throw error;
    }
};

export const buyTickets = async (lotteryId: string, amount: number) => {
    lotteryStore.setState({ buying: true });
    try {
        await request("/gamedata/lottery/tickets", { method: "POST", body: JSON.stringify({ lotteryId, amount }) });
        await refresh("inventory", "lottery");
    } finally {
        lotteryStore.setState({ buying: false });
    }
};
