import { describe, expect, it } from "vitest";
import { assertTestDatabase, DEFAULT_TEST_DATABASE_URL } from "../integration/support/testDatabase.js";

describe("assertTestDatabase", () => {
    it("allows a database whose name ends in _test", () => {
        expect(() => assertTestDatabase(DEFAULT_TEST_DATABASE_URL)).not.toThrow();
        expect(() => assertTestDatabase("postgres://u:p@db.internal:5432/game_test")).not.toThrow();
    });

    it.each([
        "postgres://idlerpg:idlerpg@localhost:5433/idlerpg",
        "postgres://u:p@localhost:5432/idlerpg_test_backup",
        "postgres://u:p@localhost:5432/test",
        "postgres://u:p@localhost:5432/",
    ])("refuses %s", (url) => {
        expect(() => assertTestDatabase(url)).toThrow(/Refusing/);
    });

    it("refuses when no database is configured", () => {
        expect(() => assertTestDatabase(undefined)).toThrow();
        expect(() => assertTestDatabase("")).toThrow();
    });
});
