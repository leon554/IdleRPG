import { Router } from "express";
import { requireAuth } from "../../middleware/requireAuth.js";
import { leaderboardRateLimiter, progressReadRateLimiter } from "./progress.rateLimits.js";
import * as progressController from "./progress.controller.js"

export const progressRouter = Router();

progressRouter.get("/progress", requireAuth, progressReadRateLimiter, progressController.getAllProgress);
progressRouter.get("/progress/leaderboard", requireAuth, leaderboardRateLimiter, progressController.getLeaderboard);
