import { Router } from "express";
import { requireAuth } from "../../middleware/requireAuth.js";
import { catalogReadRateLimiter } from "./catalog.rateLimits.js";
import * as catalogController from "./catalog.controller.js";

export const catalogRouter = Router();

catalogRouter.get("/recipes", requireAuth, catalogReadRateLimiter, catalogController.getRecipes);
catalogRouter.get("/gathering-groups", requireAuth, catalogReadRateLimiter, catalogController.getGatheringGroups);
catalogRouter.get("/actions", requireAuth, catalogReadRateLimiter, catalogController.getActions);
