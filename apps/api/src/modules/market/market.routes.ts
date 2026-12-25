import { Router } from "express";
import { marketReadRateLimiter, marketWriteRateLimiter, priceHistoryRateLimiter } from "./market.rateLimits.js";
import * as marketController from "./market.controller.js";

export const marketRouter = Router();

marketRouter.get("/market/summary", marketReadRateLimiter, marketController.getSummary);
marketRouter.get("/market/stats", marketReadRateLimiter, marketController.getMarketStats);
marketRouter.get("/market/book", marketReadRateLimiter, marketController.getOrderBook);
marketRouter.get("/market/my-listings", marketReadRateLimiter, marketController.getMyListings);
marketRouter.get("/market/offers", marketReadRateLimiter, marketController.getOffers);
marketRouter.post("/market/listings", marketWriteRateLimiter, marketController.createListing);
marketRouter.delete("/market/listings", marketWriteRateLimiter, marketController.cancelMarketListing);
marketRouter.post("/market/listings/fill", marketWriteRateLimiter, marketController.fillListing);
marketRouter.post("/market/swap", marketWriteRateLimiter, marketController.swapItems);
marketRouter.get("/market/history", priceHistoryRateLimiter, marketController.getPriceHistory);
marketRouter.get("/market/recent-trades", marketReadRateLimiter, marketController.getRecentTrades);
marketRouter.get("/market/my-trades", marketReadRateLimiter, marketController.getPlayerTrades);
