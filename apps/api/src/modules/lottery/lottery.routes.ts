import { Router } from "express";
import { lotteryActionRateLimiter, lotteryReadRateLimiter } from "./lottery.rateLimits.js";
import * as lotteryController from "./lottery.controller.js";

export const lotteryRouter = Router();

lotteryRouter.get("/lottery", lotteryReadRateLimiter, lotteryController.getLotteries);
lotteryRouter.post("/lottery/tickets", lotteryActionRateLimiter, lotteryController.buyTickets);
