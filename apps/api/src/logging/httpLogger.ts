import { randomUUID } from "node:crypto";
import type { IncomingMessage, ServerResponse } from "node:http";
import type { Request, RequestHandler, Response } from "express";
import { pinoHttp } from "pino-http";
import { LOGGING } from "../constants.js";
import { logger, serializeError } from "./logger.js";

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const IGNORED_PREFIXES = ["/api/health"];

function requestId(req: IncomingMessage, res: ServerResponse): string {
    const incoming = req.headers[LOGGING.REQUEST_ID_HEADER.toLowerCase()];
    const id = typeof incoming === "string" && UUID_PATTERN.test(incoming) ? incoming : randomUUID();
    res.setHeader(LOGGING.REQUEST_ID_HEADER, id);
    return id;
}

function elapsedMs(res: ServerResponse): number {
    const startedAt = (res as Response).locals?.startedAt;
    return typeof startedAt === "number" ? Date.now() - startedAt : 0;
}

function requestFields(req: IncomingMessage, res: ServerResponse) {
    const expressReq = req as Request;
    const route = expressReq.route ? expressReq.originalUrl.split("?")[0] : undefined;
    const userId = (res as Response).locals?.user?.id as string | undefined;
    return { route, userId, ip: expressReq.ip };
}

export const httpLogger = pinoHttp({
    logger,
    genReqId: requestId,
    quietReqLogger: true,
    autoLogging: { ignore: (req) => IGNORED_PREFIXES.some((prefix) => req.url?.startsWith(prefix)) },
    customLogLevel: (_req, res, err) => {
        if (err || res.statusCode >= 500) return "error";
        if (elapsedMs(res) >= LOGGING.SLOW_REQUEST_MS) return "warn";
        return "info";
    },
    customSuccessObject: (req, res, value) => ({ ...value, ...requestFields(req, res) }),
    customErrorObject: (req, res, _err, value) => ({ ...value, ...requestFields(req, res) }),
    serializers: {
        req: (req: { id: string; method: string; url: string }) => ({ id: req.id, method: req.method, url: req.url }),
        res: (res: { statusCode: number }) => ({ statusCode: res.statusCode }),
        err: serializeError,
    },
});

export const markRequestStart: RequestHandler = (_req, res, next) => {
    res.locals.startedAt = Date.now();
    next();
};
