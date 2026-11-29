import { Router } from "express";
import { requireAuth } from "../../middleware/requireAuth.js";
import * as marketController from "./market.controller.js";

export const marketRouter = Router();

marketRouter.get("/market/listings", requireAuth, marketController.getListings);
marketRouter.post("/market/listings", requireAuth, marketController.createListing);
