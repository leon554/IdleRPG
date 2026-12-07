import { Router } from "express";
import { requireAuth } from "../../middleware/requireAuth.js";
import { questActionRateLimiter, questReadRateLimiter } from "./quest.rateLimits.js";
import * as questController from "./quest.controller.js";

export const questRouter = Router();

questRouter.get("/quests", requireAuth, questReadRateLimiter, questController.getQuests);
questRouter.post("/quests/claim", requireAuth, questActionRateLimiter, questController.claimQuest);
