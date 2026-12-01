import { createStore } from "@/lib/store";
import { request } from "@/lib/api-service-layer/util";
import type { Leaderboard } from "@idlerpg/shared";

type LeaderboardState = {
    leaderboard: Leaderboard | null;
    status: "idle" | "loading" | "ready" | "error";
};

export const leaderboardStore = createStore<LeaderboardState>({ leaderboard: null, status: "idle" });

export const loadLeaderboard = async () => {
    if (leaderboardStore.getState().status !== "ready") leaderboardStore.setState({ status: "loading" });
    try {
        const leaderboard = await request<Leaderboard>("/gamedata/progress/leaderboard");
        leaderboardStore.setState({ leaderboard, status: "ready" });
    } catch (error) {
        leaderboardStore.setState({ status: "error" });
        throw error;
    }
};
