import { DAY_MS, HOUR_MS, LOTTERY, MINUTE_MS } from "../../constants.js";
import type { Job } from "../../jobs/scheduler.js";
import { createLottery, drawLotteries } from "./lottery.service.js";

export const lotteryJobs: Job[] = [
    {
        name: "create-lottery",
        intervalMs: HOUR_MS,
        run: async () => {
            await createLottery({
                maxUserTickets: LOTTERY.maxUserTickets,
                ticketPrice: LOTTERY.ticketPrice,
                houseFee: LOTTERY.houseFee,
                drawTime: new Date(Date.now() + DAY_MS * 6.5)
            });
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