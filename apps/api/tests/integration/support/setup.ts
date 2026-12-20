import { afterAll, beforeEach } from "vitest";
import { pool } from "../../../src/db/index.js";
import { resetPlayerData } from "./database.js";
import { assertTestDatabase } from "./testDatabase.js";

assertTestDatabase(process.env.DATABASE_URL);

beforeEach(async () => {
    await resetPlayerData();
});

afterAll(async () => {
    await pool.end();
});
