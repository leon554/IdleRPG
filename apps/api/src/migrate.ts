import path from "node:path";
import { pool } from "./db/index.js";
import { migrateAndSeed } from "./db/migrateAndSeed.js";
import { logger } from "./logging/logger.js";

const MIGRATIONS_FOLDER = path.resolve(import.meta.dirname, "../drizzle");

try {
    await migrateAndSeed(MIGRATIONS_FOLDER);
    await pool.end();
    logger.flush();
} catch (err) {
    logger.error({ err }, "migrate and seed failed");
    logger.flush();
    process.exit(1);
}
