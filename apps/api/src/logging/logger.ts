import { pino } from "pino";
import { env } from "../env.js";

const REDACTED_PATHS = [
    "password",
    "*.password",
    "token",
    "*.token",
    "emailCode",
    "*.emailCode",
    "req.headers.authorization",
];

const QUERY_PARAMS_PATTERN = /\nparams: .*/g;

const stripQueryParams = (text: string | undefined) => text?.replace(QUERY_PARAMS_PATTERN, "\nparams: [Redacted]");

export function serializeError(err: Error) {
    const { params: _params, ...serialized } = pino.stdSerializers.err(err) as ReturnType<typeof pino.stdSerializers.err> & { params?: unknown };
    return { ...serialized, message: stripQueryParams(serialized.message) ?? "", stack: stripQueryParams(serialized.stack) ?? "" };
}

export const logger = pino({
    level: env.logLevel,
    base: { service: "api" },
    redact: REDACTED_PATHS,
    serializers: { err: serializeError },
    transport: env.isProduction ? undefined : { target: "pino-pretty", options: { colorize: true, translateTime: "SYS:HH:MM:ss.l" } },
});

export type Logger = typeof logger;
