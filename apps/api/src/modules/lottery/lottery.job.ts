import { DAY_MS, HOUR_MS, LOTTERY, LOTTERY_CREATION_DATA, MINUTE_MS } from "../../constants.js";
import type { Job } from "../../jobs/scheduler.js";
import { createLottery, drawLotteries } from "./lottery.service.js";

export const lotteryJobs: Job[] = [
    {
        name: "create-lottery",
        intervalMs: HOUR_MS,
        run: async () => {
            await createLottery(LOTTERY_CREATION_DATA());
        },
    },
    {
        name: "draw-lottery",
        intervalMs: MINUTE_MS/2,
        run: async () => {
            await drawLotteries();
        },
    },
];