import { Router } from "express";
import { adminReadRateLimiter, adminWriteRateLimiter } from "./admin.rateLimits.js";
import * as adminController from "./admin.controller.js";

export const adminRouter = Router();

adminRouter.get("/users", adminReadRateLimiter, adminController.searchUsers);
adminRouter.get("/users/detail", adminReadRateLimiter, adminController.getUserDetail);
adminRouter.post("/users/ban", adminWriteRateLimiter, adminController.banUser);
adminRouter.post("/users/unban", adminWriteRateLimiter, adminController.unbanUser);
