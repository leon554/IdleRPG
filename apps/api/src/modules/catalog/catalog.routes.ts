import { Router } from "express";
import { catalogReadRateLimiter } from "./catalog.rateLimits.js";
import * as catalogController from "./catalog.controller.js";

export const catalogRouter = Router();

catalogRouter.get("/recipes", catalogReadRateLimiter, catalogController.getRecipes);
catalogRouter.get("/gathering-groups", catalogReadRateLimiter, catalogController.getGatheringGroups);
catalogRouter.get("/actions", catalogReadRateLimiter, catalogController.getActions);
