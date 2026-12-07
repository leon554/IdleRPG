import { Router } from "express";
import { requireAuth } from "../../middleware/requireAuth.js";
import { statsReadRateLimiter } from "./stats.rateLimits.js";
import * as statsController from "./stats.controller.js";

export const statsRouter = Router();

statsRouter.get("/stats", requireAuth, statsReadRateLimiter, statsController.getStats);
