import type { RequestHandler } from "express";
import { getAuthUser } from "../../middleware/requireAuth.js";
import { withBody, withQuery } from "../../validation/validate.js";
import { cancelListingSchema, createListingSchema, fillListingSchema, priceHistorySchema } from "./market.schemas.js";
import * as marketService from "./market.service.js";

export const getListings: RequestHandler = async (_req, res) => {
    res.status(200).json(await marketService.getActiveListings());
};

export const createListing = withBody(createListingSchema, async (body, _req, res) => {
    await marketService.createMarketListing(getAuthUser(res).id, {
        ...body,
        equipmentId: body.equipmentId ?? null,
        resourceId: body.resourceId ?? null,
    });
    res.status(201).end();
});

export const cancelMarketListing = withBody(cancelListingSchema, async (body, _req, res) => {
    await marketService.cancelMarketListing(getAuthUser(res).id, body.listingId);
    res.status(201).end();
});

export const getPriceHistory = withQuery(priceHistorySchema, async (query, _req, res) => {
    const history = await marketService.getPriceHistory(query);
    // no-cache, not max-age: a client copy can't be cleared when a trade happens, so the app must always
    // ask. The server's own cache (cleared on every trade) keeps those requests cheap.
    res.set("Cache-Control", "no-cache");
    res.status(200).json(history);
});

export const fillListing =withBody(fillListingSchema, async (body, _req, res) => {
    res.status(200).json(await marketService.fillListing(getAuthUser(res).id, body.listingId, body.amount));
});
