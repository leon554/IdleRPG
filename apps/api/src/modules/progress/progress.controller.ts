import { type RequestHandler } from "express";
import type { PlayerProgress } from "@idlerpg/shared";
import { getAuthUser } from "../../middleware/requireAuth.js";
import * as progressService from "./progress.service.js"
import * as questService from "../quest/quest.service.js";
import { withBody, withQuery } from "../../validation/validate.js";
import { getAllUserProgressSchema } from "./progress.schema.js";

export const getAllProgress: RequestHandler = async (_req, res) => {
    const user = getAuthUser(res);
    const progress = await progressService.getAllCategoryProgress(user.id);
    res.status(200).json(progress);
};

export const getAllUserProgress = withBody(getAllUserProgressSchema, async (query, _req, res) => {
    const [progress, questsCompleted] = await Promise.all([
        progressService.getAllCategoryProgress(query.userId),
        questService.countCompletedQuests(query.userId),
    ]);
    const playerProgress: PlayerProgress = { progress, questsCompleted };
    res.status(200).json(playerProgress);
});

export const getLeaderboard: RequestHandler = async (_req, res) => {
    const user = getAuthUser(res);
    const leaderboard = await progressService.getLeaderboard(user.id);
    res.status(200).json(leaderboard);
};
