import { Router } from "express";
import { leaderboardRateLimiter, progressReadRateLimiter } from "./progress.rateLimits.js";
import * as progressController from "./progress.controller.js"

export const progressRouter = Router();

progressRouter.get("/progress", progressReadRateLimiter, progressController.getAllProgress);
progressRouter.post("/progress/user", progressReadRateLimiter, progressController.getAllUserProgress);
progressRouter.get("/progress/leaderboard", leaderboardRateLimiter, progressController.getLeaderboard);
