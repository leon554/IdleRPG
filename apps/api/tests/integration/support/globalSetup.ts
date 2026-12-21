import path from "node:path";
import { assertTestDatabase } from "./testDatabase.js";

export default async function setup() {
    assertTestDatabase(process.env.DATABASE_URL);

    const { pool } = await import("../../../src/db/index.js");
    const { migrateAndSeed } = await import("../../../src/db/migrateAndSeed.js");

    try {
        await migrateAndSeed(path.resolve(import.meta.dirname, "../../../drizzle"));
    } finally {
        await pool.end();
    }
}
