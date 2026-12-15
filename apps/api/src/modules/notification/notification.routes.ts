import { Router } from "express";
import { notificationActionRateLimiter, notificationReadRateLimiter } from "./notification.rateLimits.js";
import * as notificationController from "./notification.controller.js";

export const notificationRouter = Router();

notificationRouter.get("/notifications", notificationReadRateLimiter, notificationController.getNotifications);
notificationRouter.post("/notifications/dismiss", notificationActionRateLimiter, notificationController.dismissNotification);
