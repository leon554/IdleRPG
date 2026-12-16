import { Router } from "express";
import { inventoryActionRateLimiter, inventoryReadRateLimiter } from "./inventory.rateLimits.js";
import * as inventoryController from "./inventory.controller.js";

export const inventoryRouter = Router();

inventoryRouter.get("/inventory", inventoryReadRateLimiter, inventoryController.getInventory);
inventoryRouter.post("/inventory/sell", inventoryActionRateLimiter, inventoryController.sellStack);
inventoryRouter.post("/inventory/upgrade", inventoryActionRateLimiter, inventoryController.increaseInventorySpace);
