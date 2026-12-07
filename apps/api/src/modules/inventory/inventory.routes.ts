import { Router } from "express";
import { requireAuth } from "../../middleware/requireAuth.js";
import { inventoryActionRateLimiter, inventoryReadRateLimiter } from "./inventory.rateLimits.js";
import * as inventoryController from "./inventory.controller.js";

export const inventoryRouter = Router();

inventoryRouter.get("/inventory", requireAuth, inventoryReadRateLimiter, inventoryController.getInventory);
inventoryRouter.post("/inventory/sell", requireAuth, inventoryActionRateLimiter, inventoryController.sellStack);
