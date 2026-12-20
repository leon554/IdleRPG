import path from "node:path";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { assertTestDatabase } from "./testDatabase.js";

export default async function setup() {
    assertTestDatabase(process.env.DATABASE_URL);

    const { db, pool } = await import("../../../src/db/index.js");
    const { seed } = await import("../../../src/db/seedData.js");

    try {
        await migrate(db, { migrationsFolder: path.resolve(import.meta.dirname, "../../../drizzle") });
        await seed();
    } finally {
        await pool.end();
    }
}
