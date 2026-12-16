import cors from 'cors';
import express from 'express';
import { env } from './env.js';
import { errorHandler } from './errorHandler.js';
import { db } from './db/index.js'; 
import { startJobs } from './jobs/index.js';
import { globalIpRateLimiter } from './middleware/rateLimits.js';
import { requireAuth } from './middleware/requireAuth.js';
import { requireVerified } from './middleware/requireVerified.js';
import { requireNotBanned } from './middleware/requireNotBanned.js';
import { healthRouter } from './modules/health/health.routes.js';
import { authRouter } from './modules/auth/auth.routes.js';
import { catalogRouter } from './modules/catalog/catalog.routes.js';
import { statsRouter } from './modules/stats/stats.routes.js';
import { taskRouter } from './modules/task/task.routes.js';
import { inventoryRouter } from './modules/inventory/inventory.routes.js';
import { progressRouter } from './modules/progress/progress.routes.js';
import { equipmentRouter } from './modules/equipment/equipment.routes.js';
import { marketRouter } from './modules/market/market.routes.js';
import { notificationRouter } from './modules/notification/notification.routes.js';
import { questRouter } from './modules/quest/quest.routes.js';
import { lotteryRouter } from './modules/lottery/lottery.routes.js';
import { adminRouter } from './modules/admin/admin.routes.js';
import { requireRole } from './middleware/requireRole.js';
import { economyRouter } from './modules/economy/economy.routes.js';

const app = express();
app.set("trust proxy", env.trustProxy);

app.use(cors({ origin: env.corsOrigins }));
app.use(express.json());

app.use("/api/health", healthRouter);
app.use("/api", globalIpRateLimiter);
app.use("/api/auth", authRouter);
app.use("/api/gamedata", requireAuth, requireNotBanned, requireVerified, catalogRouter, statsRouter, taskRouter, inventoryRouter, progressRouter, equipmentRouter, marketRouter, notificationRouter, questRouter, lotteryRouter);
app.use("/api/admin", requireAuth, requireNotBanned, requireVerified, requireRole("admin"), adminRouter, economyRouter);

app.use(errorHandler);

const server = app.listen(env.port, '0.0.0.0', () => {
    console.log(`API listening on port ${env.port}`);
});

const stopJobs = env.enableJobs ? startJobs() : async () => {};

let shuttingDown = false;

async function shutdown(signal: string) {
    if (shuttingDown) return; 
    shuttingDown = true;

    console.log(`Shutting down (${signal})`);
    setTimeout(() => process.exit(1), 10_000).unref(); 

    try {
        await Promise.all([
            new Promise<void>((resolve) => server.close(() => resolve())), 
            stopJobs(),                                                   
        ]);
        await db.$client.end(); 
        process.exit(0);
    } catch (err) {
        console.error("Error during shutdown", err);
        process.exit(1);
    }
}

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));