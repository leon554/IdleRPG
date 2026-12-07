import { Router } from "express";
import { requireAuth } from "../../middleware/requireAuth.js";
import * as marketController from "./market.controller.js";

export const marketRouter = Router();

marketRouter.get("/market/summary", requireAuth, marketController.getSummary);
marketRouter.get("/market/stats", requireAuth, marketController.getMarketStats);
marketRouter.get("/market/book", requireAuth, marketController.getOrderBook);
marketRouter.get("/market/my-listings", requireAuth, marketController.getMyListings);
marketRouter.post("/market/listings", requireAuth, marketController.createListing);
marketRouter.delete("/market/listings", requireAuth, marketController.cancelMarketListing);
marketRouter.post("/market/listings/fill", requireAuth, marketController.fillListing);
marketRouter.get("/market/history", requireAuth, marketController.getPriceHistory);
