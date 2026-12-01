import { Router } from "express";
import { requireAuth } from "../../middleware/requireAuth.js";
import * as notificationController from "./notification.controller.js";

export const notificationRouter = Router();

notificationRouter.get("/notifications", requireAuth, notificationController.getNotifications);
notificationRouter.post("/notifications/dismiss", requireAuth, notificationController.dismissNotification);
