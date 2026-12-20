import type { AuthUser } from "@idlerpg/shared";
import type { Request, RequestHandler, Response } from "express";
import { describe, expect, it, vi } from "vitest";
import { HttpError } from "../../src/http/errors.js";
import { requireNotBanned } from "../../src/middleware/requireNotBanned.js";
import { requireRole } from "../../src/middleware/requireRole.js";
import { requireVerified } from "../../src/middleware/requireVerified.js";

const DAY_MS = 24 * 60 * 60 * 1000;

const user = (overrides: Partial<AuthUser> = {}): AuthUser => ({
    id: "user-1",
    role: "player",
    emailVerifiedAt: new Date("2026-01-01T00:00:00Z"),
    bannedAt: null,
    banReason: null,
    bannedUntil: null,
    ...overrides,
});

const run = (middleware: RequestHandler, authUser: AuthUser) => {
    const next = vi.fn<(err?: unknown) => void>();
    const res = { locals: { user: authUser } } as unknown as Response;
    let error: unknown;
    try {
        middleware({} as Request, res, next);
    } catch (err) {
        error = err;
    }
    return { next, error };
};

const expectPassed = ({ next, error }: ReturnType<typeof run>) => {
    expect(error).toBeUndefined();
    expect(next).toHaveBeenCalledOnce();
    expect(next).toHaveBeenCalledWith();
};

const expectRejected = ({ next, error }: ReturnType<typeof run>, status: number, code: string) => {
    expect(error).toBeInstanceOf(HttpError);
    expect(error).toMatchObject({ status, code });
    expect(next).not.toHaveBeenCalled();
};

describe("requireRole", () => {
    it("lets a user with the required role through", () => {
        expectPassed(run(requireRole("admin"), user({ role: "admin" })));
    });

    it("lets a user through when any of the roles match", () => {
        expectPassed(run(requireRole("admin", "player"), user({ role: "player" })));
    });

    it("hides the route from a user without the role", () => {
        expectRejected(run(requireRole("admin"), user({ role: "player" })), 404, "not_found");
    });

    it("lets nobody through when no roles are given", () => {
        expectRejected(run(requireRole(), user({ role: "admin" })), 404, "not_found");
    });
});

describe("requireVerified", () => {
    it("lets a verified user through", () => {
        expectPassed(run(requireVerified, user()));
    });

    it("blocks a user who has not verified their email", () => {
        expectRejected(run(requireVerified, user({ emailVerifiedAt: null })), 403, "email_not_verified");
    });
});

describe("requireNotBanned", () => {
    const bannedAt = new Date(Date.now() - DAY_MS);

    it("lets a user who was never banned through", () => {
        expectPassed(run(requireNotBanned, user()));
    });

    it("lets a user through once their ban has ended", () => {
        expectPassed(run(requireNotBanned, user({ bannedAt, banReason: "spam", bannedUntil: new Date(Date.now() - 1000) })));
    });

    it("blocks a permanently banned user and says why", () => {
        const result = run(requireNotBanned, user({ bannedAt, banReason: "cheating", bannedUntil: null }));

        expectRejected(result, 403, "account_banned");
        expect(result.error).toMatchObject({ details: { reason: "cheating", bannedUntil: null } });
    });

    it("blocks a temporarily banned user and says when the ban ends", () => {
        const bannedUntil = new Date(Date.now() + DAY_MS);
        const result = run(requireNotBanned, user({ bannedAt, banReason: "spam", bannedUntil }));

        expectRejected(result, 403, "account_banned");
        expect(result.error).toMatchObject({ details: { reason: "spam", bannedUntil: bannedUntil.toISOString() } });
    });
});
