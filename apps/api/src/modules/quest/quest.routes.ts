import { Router } from "express";
import { requireAuth } from "../../middleware/requireAuth.js";
import * as questController from "./quest.controller.js";

export const questRouter = Router();

questRouter.get("/quests", requireAuth, questController.getQuests);
questRouter.post("/quests/claim", requireAuth, questController.claimQuest);
