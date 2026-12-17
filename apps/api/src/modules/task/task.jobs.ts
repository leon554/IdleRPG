import type { Job } from "../../jobs/scheduler.js";
import { getLogger } from "../../logging/requestContext.js";
import { TASK } from "../../constants.js";
import * as taskService from "./task.service.js";

export const taskJobs: Job[] = [
    {
        name: "expire-overdue-tasks",
        intervalMs: TASK.EXPIRE_OVERDUE_INTERVAL_MS,
        run: async () => {
            const expired = await taskService.expireOverdueTasks();
            if (expired > 0) getLogger().info({ expired }, "expired overdue tasks");
        },
    },
];
