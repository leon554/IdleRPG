import { Router } from "express";
import { requireAuth } from "../../middleware/requireAuth.js";
import { equipmentActionRateLimiter, equipmentReadRateLimiter } from "./equipment.rateLimits.js";
import * as equipmentController from "./equipment.controller.js";

export const equipmentRouter = Router();

equipmentRouter.get("/equipment", requireAuth, equipmentReadRateLimiter, equipmentController.getEquipment);
equipmentRouter.post("/equipment/equip", requireAuth, equipmentActionRateLimiter, equipmentController.equip);
equipmentRouter.post("/equipment/unequip", requireAuth, equipmentActionRateLimiter, equipmentController.unequip);
