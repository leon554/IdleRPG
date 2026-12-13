import { Router } from "express";
import { requireAuth } from "../../middleware/requireAuth.js";
import { lotteryActionRateLimiter, lotteryReadRateLimiter } from "./lottery.rateLimits.js";
import * as lotteryController from "./lottery.controller.js";

export const lotteryRouter = Router();

lotteryRouter.get("/lottery", requireAuth, lotteryReadRateLimiter, lotteryController.getLotteries);
lotteryRouter.post("/lottery/tickets", requireAuth, lotteryActionRateLimiter, lotteryController.buyTickets);
