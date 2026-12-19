import { Router } from "express";
import { requireRole } from "../../middleware/requireRole.js";
import { adminReadRateLimiter, adminWriteRateLimiter } from "../admin/admin.rateLimits.js";
import * as globalEffectController from "./globalEffect.controller.js";

export const globalEffectRouter = Router();

globalEffectRouter.use("/effects", requireRole("admin"));
globalEffectRouter.get("/effects", adminReadRateLimiter, globalEffectController.listGlobalEffects);
globalEffectRouter.post("/effects/create", adminWriteRateLimiter, globalEffectController.createGlobalEffect);
globalEffectRouter.post("/effects/delete", adminWriteRateLimiter, globalEffectController.deleteGlobalEffect);
