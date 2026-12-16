import { withBody, withQuery } from "../../validation/validate.js";
import { getAuthUser } from "../../middleware/requireAuth.js";
import { banUserSchema, unbanUserSchema, userDetailSchema, userSearchSchema } from "./admin.schemas.js";
import * as adminService from "./admin.service.js";

export const searchUsers = withQuery(userSearchSchema, async (query, _req, res) => {
    res.status(200).json(await adminService.searchUsers(query.search || undefined, query.page));
});

export const getUserDetail = withQuery(userDetailSchema, async (query, _req, res) => {
    res.status(200).json(await adminService.getUserDetail(query.userId));
});

export const banUser = withBody(banUserSchema, async (body, _req, res) => {
    res.status(200).json(await adminService.banUser(getAuthUser(res).id, body.userId, body.reason, body.durationHours));
});

export const unbanUser = withBody(unbanUserSchema, async (body, _req, res) => {
    res.status(200).json(await adminService.unbanUser(body.userId));
});
