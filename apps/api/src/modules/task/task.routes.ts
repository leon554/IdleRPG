import { Router } from "express";
import { requireAuth } from "../../middleware/requireAuth.js";
import { taskActionRateLimiter, taskReadRateLimiter } from "./task.rateLimits.js";
import * as taskController from "./task.controller.js";

export const taskRouter = Router();

taskRouter.post("/tasks/gather", requireAuth, taskActionRateLimiter, taskController.createGatherTask);
taskRouter.post("/tasks/craft", requireAuth, taskActionRateLimiter, taskController.createCraftTask);
taskRouter.get("/tasks/active-task", requireAuth, taskReadRateLimiter, taskController.getActiveTask);
taskRouter.post("/tasks/claim", requireAuth, taskActionRateLimiter, taskController.claimTask);
taskRouter.post("/tasks/stop-task", requireAuth, taskActionRateLimiter, taskController.stopTask);
