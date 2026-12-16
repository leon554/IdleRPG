import { Router } from "express";
import { taskActionRateLimiter, taskReadRateLimiter } from "./task.rateLimits.js";
import * as taskController from "./task.controller.js";

export const taskRouter = Router();

taskRouter.post("/tasks/gather", taskActionRateLimiter, taskController.createGatherTask);
taskRouter.post("/tasks/craft", taskActionRateLimiter, taskController.createCraftTask);
taskRouter.get("/tasks/active-task", taskReadRateLimiter, taskController.getActiveTask);
taskRouter.post("/tasks/claim", taskActionRateLimiter, taskController.claimTaskAndGetState);
taskRouter.post("/tasks/stop-task", taskActionRateLimiter, taskController.stopTask);
