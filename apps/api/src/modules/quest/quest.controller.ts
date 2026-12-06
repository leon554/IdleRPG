import type { RequestHandler } from "express";
import { getAuthUser } from "../../middleware/requireAuth.js";
import { withBody } from "../../validation/validate.js";
import { claimQuestSchema } from "./quest.schemas.js";
import * as questService from "./quest.service.js";

export const getQuests: RequestHandler = async (_req, res) => {
    res.status(200).json(await questService.getQuests(getAuthUser(res).id));
};

export const claimQuest = withBody(claimQuestSchema, async (body, _req, res) => {
    res.status(200).json(await questService.claimQuest(getAuthUser(res).id, body.questId));
});
