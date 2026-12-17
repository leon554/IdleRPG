import { AsyncLocalStorage } from "node:async_hooks";
import type { RequestHandler } from "express";
import { logger, type Logger } from "./logger.js";

type LogContext = { logger: Logger };

const storage = new AsyncLocalStorage<LogContext>();

export const getLogger = (): Logger => storage.getStore()?.logger ?? logger;

export const runWithLogger = <T>(contextLogger: Logger, fn: () => T): T => storage.run({ logger: contextLogger }, fn);

export function addLogFields(fields: Record<string, unknown>) {
    const context = storage.getStore();
    if (context) context.logger = context.logger.child(fields);
}

export const requestContext: RequestHandler = (req, _res, next) => runWithLogger(req.log, next);
