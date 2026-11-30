import type { RequestHandler } from "express";
import { getAuthUser } from "../../middleware/requireAuth.js";
import { withBody } from "../../validation/validate.js";
import { cancelListingSchema, createListingSchema, fillListingSchema } from "./market.schemas.js";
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

export const fillListing = withBody(fillListingSchema, async (body, _req, res) => {
    res.status(200).json(await marketService.fillListing(getAuthUser(res).id, body.listingId, body.amount));
});
