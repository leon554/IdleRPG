import { Router } from "express";
import { equipmentActionRateLimiter, equipmentReadRateLimiter } from "./equipment.rateLimits.js";
import * as equipmentController from "./equipment.controller.js";

export const equipmentRouter = Router();

equipmentRouter.get("/equipment", equipmentReadRateLimiter, equipmentController.getEquipment);
equipmentRouter.post("/equipment/equip", equipmentActionRateLimiter, equipmentController.equip);
equipmentRouter.post("/equipment/equip-best", equipmentActionRateLimiter, equipmentController.equipBest);
equipmentRouter.post("/equipment/unequip", equipmentActionRateLimiter, equipmentController.unequip);
equipmentRouter.post("/equipment/unequip-group", equipmentActionRateLimiter, equipmentController.unequipGroup);
