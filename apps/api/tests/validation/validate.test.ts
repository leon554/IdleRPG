import type { Request, Response } from "express";
import { describe, expect, it, vi } from "vitest";
import { HttpError } from "../../src/http/errors.js";
import { int, optional, str } from "../../src/validation/typeValidation.js";
import { validate, withBody, withQuery } from "../../src/validation/validate.js";

const schema = { name: str({ minLength: 1, maxLength: 20 }), amount: int(1, 100), note: optional(str({ maxLength: 10 })) };

describe("validate", () => {
    it("returns the cleaned-up values when everything is valid", () => {
        expect(validate(schema, { name: "  iron ", amount: 5, note: "hi" })).toEqual({ name: "iron", amount: 5, note: "hi" });
    });

    it.each([null, undefined, "text", 5, [], [{ name: "iron", amount: 5 }]])("rejects a body that is not an object: %j", (body) => {
        expect(validate(schema, body)).toBeNull();
    });

    it("rejects an array even when every field is optional", () => {
        expect(validate({ note: optional(str()) }, [])).toBeNull();
        expect(validate({ note: optional(str()) }, {})).toEqual({});
    });

    it("rejects a missing required field", () => {
        expect(validate(schema, { name: "iron" })).toBeNull();
    });

    it("rejects an invalid field", () => {
        expect(validate(schema, { name: "iron", amount: 0 })).toBeNull();
        expect(validate(schema, { name: "", amount: 5 })).toBeNull();
    });

    it("allows an optional field to be left out", () => {
        expect(validate(schema, { name: "iron", amount: 5 })).toEqual({ name: "iron", amount: 5 });
    });

    it("still checks an optional field when it is sent", () => {
        expect(validate(schema, { name: "iron", amount: 5, note: "far too long a note" })).toBeNull();
        expect(validate(schema, { name: "iron", amount: 5, note: null })).toBeNull();
    });

    it("drops fields the schema does not know about", () => {
        expect(validate(schema, { name: "iron", amount: 5, isAdmin: true })).toEqual({ name: "iron", amount: 5 });
    });
});

const fakeRes = {} as Response;

describe.each([
    ["withBody", withBody, (data: unknown) => ({ body: data }) as Request],
    ["withQuery", withQuery, (data: unknown) => ({ query: data }) as unknown as Request],
])("%s", (_, wrap, requestWith) => {
    it("calls the handler with the validated data", async () => {
        const handler = vi.fn();
        const req = requestWith({ name: " iron ", amount: 5, extra: 1 });

        await wrap(schema, handler)(req, fakeRes, vi.fn());

        expect(handler).toHaveBeenCalledWith({ name: "iron", amount: 5 }, req, fakeRes);
    });

    it("throws a 400 invalid_input error and skips the handler when validation fails", async () => {
        const handler = vi.fn();

        const result = wrap(schema, handler)(requestWith({ name: "iron" }), fakeRes, vi.fn());

        await expect(result).rejects.toBeInstanceOf(HttpError);
        await expect(result).rejects.toMatchObject({ status: 400, code: "invalid_input" });
        expect(handler).not.toHaveBeenCalled();
    });

    it("waits for an async handler", async () => {
        let finished = false;
        const handler = async () => {
            await new Promise((resolve) => setTimeout(resolve, 5));
            finished = true;
        };

        await wrap(schema, handler)(requestWith({ name: "iron", amount: 5 }), fakeRes, vi.fn());

        expect(finished).toBe(true);
    });
});
