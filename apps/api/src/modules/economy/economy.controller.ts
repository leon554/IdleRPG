import { withQuery } from "../../validation/validate.js";
import { itemDetailSchema, itemListSchema, overviewSchema } from "./economy.schemas.js";
import * as economyService from "./economy.service.js";

export const getOverview = withQuery(overviewSchema, async (query, _req, res) => {
    res.status(200).json(await economyService.getEconomyOverview(query.days));
});

export const getItemList = withQuery(itemListSchema, async (query, _req, res) => {
    res.status(200).json(await economyService.getItemsOverviewList(query.days, query.sort ?? "goldTraded", query.search || undefined));
});

export const getItemDetail = withQuery(itemDetailSchema, async (query, _req, res) => {
    res.status(200).json(await economyService.getItemDetails(query.days, { kind: query.itemKind, id: query.itemId, rarityId: query.rarityId }));
});
