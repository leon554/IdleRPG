import type { Request, Response, RequestHandler } from "express";
import { badRequest } from "../shared/errors.js";



export type Validator<T> = ((value: unknown) => T | undefined) & { optional?: boolean };
export type Schema = Record<string, Validator<unknown>>;

type OptionalKeys<S extends Schema> = {
    [K in keyof S]: S[K] extends { optional: true } ? K : never;
}[keyof S];


export type Infer<S extends Schema> = {
    [K in Exclude<keyof S, OptionalKeys<S>>]: NonNullable<ReturnType<S[K]>>;
} & {
    [K in OptionalKeys<S>]?: NonNullable<ReturnType<S[K]>>;
};

export function validate<S extends Schema>(schema: S, body: unknown): Infer<S> | null {
    if (typeof body !== "object" || body === null || Array.isArray(body)) return null;

    const input = body as Record<string, unknown>;
    const out: Record<string, unknown> = {};

    for (const key of Object.keys(schema)) {
        const raw = input[key];
        if (raw === undefined && schema[key].optional) continue;

        const result = schema[key](raw);
        if (result === undefined) return null;

        out[key] = result;
    }

    return out as Infer<S>;
}

export function withBody<S extends Schema>(schema: S, handler: (body: Infer<S>, req: Request, res: Response) => unknown): RequestHandler {
    // Express 5 forwards thrown/rejected errors to errorHandler, so no try/catch is needed
    return async (req, res) => {
        const body = validate(schema, req.body);
        if (!body) throw badRequest("invalid_input");

        await handler(body, req, res);
    };
}

// For GET requests. Query values always arrive as strings (or arrays of them for repeated keys),
// so the schema should use string validators and convert numbers itself.
export function withQuery<S extends Schema>(schema: S, handler: (query: Infer<S>, req: Request, res: Response) => unknown): RequestHandler {
    return async (req, res) => {
        const query = validate(schema, req.query);
        if (!query) throw badRequest("invalid_input");

        await handler(query, req, res);
    };
}