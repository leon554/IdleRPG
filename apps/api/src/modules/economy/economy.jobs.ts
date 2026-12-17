import type { Job } from "../../jobs/scheduler.js";
import { getLogger } from "../../logging/requestContext.js";
import { ECONOMY } from "../../constants.js";
import * as economyService from "./economy.service.js";

export const economyJobs: Job[] = [
    {
        name: "aggregate-economy-stats",
        intervalMs: 1000 * 60,
        run: async () => {
            const result = await economyService.aggregateEconomy();
            if (result.skipped) getLogger().info("economy aggregation skipped: another instance holds the lock");
        },
    },
];
