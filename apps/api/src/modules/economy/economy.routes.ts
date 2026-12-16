import { Router } from "express";
import { adminReadRateLimiter } from "../admin/admin.rateLimits.js";
import * as economyController from "./economy.controller.js";

export const economyRouter = Router();

economyRouter.get("/economy", adminReadRateLimiter, economyController.getOverview);
economyRouter.get("/economy/items", adminReadRateLimiter, economyController.getItemList);
economyRouter.get("/economy/item", adminReadRateLimiter, economyController.getItemDetail);
