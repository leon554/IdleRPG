import { Router } from "express";
import { requireAuth } from "../../middleware/requireAuth.js";
import { globalIpRateLimiter } from "../../middleware/rateLimits.js";
import * as catalogController from "./catalog.controller.js";

export const catalogRouter = Router();

catalogRouter.get("/recipes", globalIpRateLimiter, requireAuth, catalogController.getRecipes);
catalogRouter.get("/gathering-groups", globalIpRateLimiter, requireAuth, catalogController.getGatheringGroups);
catalogRouter.get("/actions", catalogController.getActions);
