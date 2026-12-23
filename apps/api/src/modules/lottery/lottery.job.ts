import { HOUR_MS } from "../../constants.js";
import type { Job } from "../../jobs/scheduler.js";
import { retireOpenLotteries } from "./lottery.service.js";

export const lotteryJobs: Job[] = [
    {
        name: "retire-lottery",
        intervalMs: HOUR_MS,
        run: async () => {
            await retireOpenLotteries();
        },
    },
];
