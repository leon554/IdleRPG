import type { RequestHandler } from "express";
import { getAuthUser } from "../../middleware/requireAuth.js";
import { withBody, withQuery } from "../../validation/validate.js";
import { cancelListingSchema, createListingSchema, fillListingSchema, itemQuerySchema, playerTradesSchema, priceHistorySchema, swapSchema } from "./market.schemas.js";
import * as marketService from "./market.service.js";

export const getSummary: RequestHandler = async (_req, res) => {
    res.status(200).json(await marketService.getMarketSummary());
};

export const getOrderBook = withQuery(itemQuerySchema, async (query, _req, res) => {
    res.status(200).json(await marketService.getOrderBook(getAuthUser(res).id, query));
});

export const getOffers: RequestHandler = async (_req, res) => {
    res.status(200).json(await marketService.getOffersForUser(getAuthUser(res).id));
};

export const getMyListings: RequestHandler = async (_req, res) => {
    res.status(200).json(await marketService.getUserListings(getAuthUser(res).id));
};

export const createListing = withBody(createListingSchema, async (body, _req, res) => {
    const result = await marketService.createMarketListing(getAuthUser(res).id, {
        ...body,
        equipmentId: body.equipmentId ?? null,
        resourceId: body.resourceId ?? null,
        targetUsername: body.targetUsername ?? null,
    });
    res.status(201).json(result);
});

export const cancelMarketListing = withBody(cancelListingSchema, async (body, _req, res) => {
    await marketService.cancelMarketListing(getAuthUser(res).id, body.listingId);
    res.status(201).end();
});

export const getPriceHistory = withQuery(priceHistorySchema, async (query, _req, res) => {
    const history = await marketService.getPriceHistory(query);
    res.set("Cache-Control", "no-cache");
    res.status(200).json(history);
});

export const fillListing =withBody(fillListingSchema, async (body, _req, res) => {
    res.status(200).json(await marketService.fillListing(getAuthUser(res).id, body.listingId, body.amount));
});


export const swapItems = withBody(swapSchema, async (body, _req, res) => {
    res.status(200).json(await marketService.swapItems(getAuthUser(res).id, body));
});

export const getMarketStats: RequestHandler = async (_req, res) => {
    res.status(200).json(await marketService.getMarketStats());
};

export const getRecentTrades = withQuery(itemQuerySchema, async (query, _req, res) => {
    res.status(200).json(await marketService.getRecentTrades(query));
});

export const getPlayerTrades = withQuery(playerTradesSchema, async (query, _req, res) => {
    res.status(200).json(await marketService.getPlayerTrades(getAuthUser(res).id, query));
});
