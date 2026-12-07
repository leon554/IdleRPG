import { Router } from "express";
import { requireAuth } from "../../middleware/requireAuth.js";
import { notificationActionRateLimiter, notificationReadRateLimiter } from "./notification.rateLimits.js";
import * as notificationController from "./notification.controller.js";

export const notificationRouter = Router();

notificationRouter.get("/notifications", requireAuth, notificationReadRateLimiter, notificationController.getNotifications);
notificationRouter.post("/notifications/dismiss", requireAuth, notificationActionRateLimiter, notificationController.dismissNotification);
