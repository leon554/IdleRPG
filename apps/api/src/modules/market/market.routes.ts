import { Router } from "express";
import { requireAuth } from "../../middleware/requireAuth.js";
import { marketReadRateLimiter, marketWriteRateLimiter, priceHistoryRateLimiter } from "./market.rateLimits.js";
import * as marketController from "./market.controller.js";

export const marketRouter = Router();

marketRouter.get("/market/summary", requireAuth, marketReadRateLimiter, marketController.getSummary);
marketRouter.get("/market/stats", requireAuth, marketReadRateLimiter, marketController.getMarketStats);
marketRouter.get("/market/book", requireAuth, marketReadRateLimiter, marketController.getOrderBook);
marketRouter.get("/market/my-listings", requireAuth, marketReadRateLimiter, marketController.getMyListings);
marketRouter.post("/market/listings", requireAuth, marketWriteRateLimiter, marketController.createListing);
marketRouter.delete("/market/listings", requireAuth, marketWriteRateLimiter, marketController.cancelMarketListing);
marketRouter.post("/market/listings/fill", requireAuth, marketWriteRateLimiter, marketController.fillListing);
marketRouter.get("/market/history", requireAuth, priceHistoryRateLimiter, marketController.getPriceHistory);
