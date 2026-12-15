import { Router } from "express";
import { statsReadRateLimiter } from "./stats.rateLimits.js";
import * as statsController from "./stats.controller.js";

export const statsRouter = Router();

statsRouter.get("/stats", statsReadRateLimiter, statsController.getStats);
