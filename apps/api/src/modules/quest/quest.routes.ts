import { Router } from "express";
import { questActionRateLimiter, questReadRateLimiter } from "./quest.rateLimits.js";
import * as questController from "./quest.controller.js";

export const questRouter = Router();

questRouter.get("/quests", questReadRateLimiter, questController.getQuests);
questRouter.post("/quests/claim", questActionRateLimiter, questController.claimQuest);
