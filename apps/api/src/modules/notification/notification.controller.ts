import type { RequestHandler } from "express";
import { getAuthUser } from "../../middleware/requireAuth.js";
import { withBody } from "../../validation/validate.js";
import { dismissNotificationSchema } from "./notification.schemas.js";
import * as notificationService from "./notification.service.js";

export const getNotifications: RequestHandler = async (_req, res) => {
    res.status(200).json(await notificationService.getPendingNotifications(getAuthUser(res).id));
};

export const dismissNotification = withBody(dismissNotificationSchema, async (body, _req, res) => {
    await notificationService.dismissNotification(getAuthUser(res).id, body.notificationId);
    res.status(204).end();
});
