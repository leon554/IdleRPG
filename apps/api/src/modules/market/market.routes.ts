import { Router } from "express";
import { requireAuth } from "../../middleware/requireAuth.js";
import * as marketController from "./market.controller.js";

export const marketRouter = Router();

marketRouter.get("/market/listings", requireAuth, marketController.getListings);
marketRouter.post("/market/listings", requireAuth, marketController.createListing);
marketRouter.delete("/market/listings", requireAuth, marketController.cancelMarketListing);
marketRouter.post("/market/listings/fill", requireAuth, marketController.fillListing);
marketRouter.get("/market/history", requireAuth, marketController.getPriceHistory);
