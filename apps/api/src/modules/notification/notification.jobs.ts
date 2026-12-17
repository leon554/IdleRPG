import type { Job } from "../../jobs/scheduler.js";
import { getLogger } from "../../logging/requestContext.js";
import { NOTIFICATION } from "../../constants.js";
import * as notificationService from "./notification.service.js";

export const notificationJobs: Job[] = [
    {
        name: "delete-expired-notifications",
        intervalMs: NOTIFICATION.CLEANUP_INTERVAL_MS,
        run: async () => {
            const deleted = await notificationService.deleteExpiredNotifications();
            if (deleted > 0) getLogger().info({ deleted }, "deleted expired notifications");
        },
    },
];
