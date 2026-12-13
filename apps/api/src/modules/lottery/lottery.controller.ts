import type { RequestHandler } from "express";
import { getAuthUser } from "../../middleware/requireAuth.js";
import { withBody } from "../../validation/validate.js";
import { buyTicketsSchema } from "./lottery.schemas.js";
import * as lotteryService from "./lottery.service.js";

export const getLotteries: RequestHandler = async (_req, res) => {
    res.status(200).json(await lotteryService.getLotteries(getAuthUser(res).id));
};

export const buyTickets = withBody(buyTicketsSchema, async (body, _req, res) => {
    await lotteryService.addTickets(getAuthUser(res).id, body.lotteryId, body.amount);
    res.status(204).end();
});
