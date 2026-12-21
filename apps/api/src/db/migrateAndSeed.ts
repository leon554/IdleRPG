import { migrate } from "drizzle-orm/node-postgres/migrator";
import { db, pool } from "./index.js";
import { seed } from "./seedData.js";
import { logger } from "../logging/logger.js";

const MIGRATION_LOCK = "idlesmith:migrate-and-seed";

export async function migrateAndSeed(migrationsFolder: string) {
    const lockClient = await pool.connect();
    try {
        const waitStartedAt = Date.now();
        await lockClient.query("select pg_advisory_lock(hashtext($1))", [MIGRATION_LOCK]);
        logger.info({ waitedMs: Date.now() - waitStartedAt }, "migration lock acquired");

        const migrateStartedAt = Date.now();
        await migrate(db, { migrationsFolder });
        logger.info({ ms: Date.now() - migrateStartedAt }, "migrations applied");

        const seedStartedAt = Date.now();
        await seed();
        logger.info({ ms: Date.now() - seedStartedAt }, "game data seeded");
    } finally {
        await lockClient.query("select pg_advisory_unlock(hashtext($1))", [MIGRATION_LOCK]).catch(() => {});
        lockClient.release();
    }
}
