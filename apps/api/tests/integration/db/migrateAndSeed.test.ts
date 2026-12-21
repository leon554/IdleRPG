import path from "node:path";
import { eq, sql } from "drizzle-orm";
import { describe, expect, it } from "vitest";
import { RECIPES, RESOURCES } from "@idlerpg/shared";
import { db } from "../../../src/db/index.js";
import { migrateAndSeed } from "../../../src/db/migrateAndSeed.js";
import { recipes, resources } from "../../../src/db/schema.js";

const MIGRATIONS_FOLDER = path.resolve(import.meta.dirname, "../../../drizzle");

const appliedMigrations = async () => {
    const result = await db.execute<{ count: string }>(sql`select count(*) as count from drizzle.__drizzle_migrations`);
    return Number(result.rows[0].count);
};

describe("migrateAndSeed", () => {
    it("is a no-op when run again on an up-to-date database", async () => {
        const before = await appliedMigrations();

        await migrateAndSeed(MIGRATIONS_FOLDER);

        expect(await appliedMigrations()).toBe(before);
        expect(await db.$count(resources)).toBe(Object.keys(RESOURCES).length);
        expect(await db.$count(recipes)).toBe(Object.keys(RECIPES).length);
    });

    it("lets two instances start at the same time", async () => {
        const before = await appliedMigrations();

        await Promise.all([migrateAndSeed(MIGRATIONS_FOLDER), migrateAndSeed(MIGRATIONS_FOLDER)]);

        expect(await appliedMigrations()).toBe(before);
        expect(await db.$count(resources)).toBe(Object.keys(RESOURCES).length);
    });

    it("restores game data that drifted from packages/shared", async () => {
        const [resourceId, definition] = Object.entries(RESOURCES)[0];
        await db.update(resources).set({ itemName: "Drifted name" }).where(eq(resources.id, resourceId));

        await migrateAndSeed(MIGRATIONS_FOLDER);

        const [row] = await db.select({ itemName: resources.itemName }).from(resources).where(eq(resources.id, resourceId));
        expect(row.itemName).toBe(definition.itemName);
    });
});
