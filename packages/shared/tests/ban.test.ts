import { describe, expect, it } from "vitest";
import { isBanned } from "../src/index.js";

const now = new Date("2026-06-01T12:00:00Z");
const bannedAt = new Date("2026-05-01T00:00:00Z");

describe("isBanned", () => {
    it("is false when the user was never banned", () => {
        expect(isBanned({ bannedAt: null, bannedUntil: null }, now)).toBe(false);
    });

    it("is true for a permanent ban", () => {
        expect(isBanned({ bannedAt, bannedUntil: null }, now)).toBe(true);
    });

    it("is true before a temporary ban ends", () => {
        expect(isBanned({ bannedAt, bannedUntil: new Date("2026-06-01T12:00:01Z") }, now)).toBe(true);
    });

    it("is false once a temporary ban has ended", () => {
        expect(isBanned({ bannedAt, bannedUntil: now }, now)).toBe(false);
        expect(isBanned({ bannedAt, bannedUntil: new Date("2026-05-15T00:00:00Z") }, now)).toBe(false);
    });

    it("accepts dates sent as strings", () => {
        expect(isBanned({ bannedAt: bannedAt.toISOString(), bannedUntil: "2026-07-01T00:00:00Z" }, now)).toBe(true);
        expect(isBanned({ bannedAt: bannedAt.toISOString(), bannedUntil: "2026-05-15T00:00:00Z" }, now)).toBe(false);
    });
});
