import type { RequestHandler } from "express";
import { withBody } from "../../validation/validate.js";
import { createGlobalEffectSchema, deleteGlobalEffectSchema } from "./globalEffect.schemas.js";
import * as globalEffectService from "./globalEffect.service.js";

export const listGlobalEffects: RequestHandler = async (_req, res) => {
    res.status(200).json(await globalEffectService.listGlobalEffects());
};

export const createGlobalEffect = withBody(createGlobalEffectSchema, async (body, _req, res) => {
    res.status(200).json(await globalEffectService.createGlobalEffect(body));
});

export const deleteGlobalEffect = withBody(deleteGlobalEffectSchema, async (body, _req, res) => {
    res.status(200).json(await globalEffectService.deleteGlobalEffect(body.id));
});
