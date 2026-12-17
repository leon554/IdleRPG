import type { Job } from "../../jobs/scheduler.js";
import { getLogger } from "../../logging/requestContext.js";
import * as marketService from "./market.service.js";
import { MARKET } from "../../constants.js";

export const marketJobs: Job[] = [
    {
        name: "settle-expired-listings",
        intervalMs: MARKET.SETTLE_EXPIRED_LISTINGS_INTERVAL_MS,
        run: async () => {
            const settled = await marketService.settleExpiredListings();
            if (settled > 0) getLogger().info({ settled }, "settled expired listings");
        },
    },
];
