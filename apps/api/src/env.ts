import path from 'node:path';
import { config } from 'dotenv';

config({ path: path.resolve(import.meta.dirname, '../../../.env'), quiet: true });

function required(name: string): string {
    const value = process.env[name];
    if (!value) throw new Error(`Missing required env var: ${name}`);
    return value;
}

function trustProxy(): number | string | false {
    const value = process.env.TRUST_PROXY?.trim();
    if (!value || value === 'false') return false;
    if (value === 'true') throw new Error('TRUST_PROXY=true trusts client-supplied X-Forwarded-For headers; set the number of proxy hops instead');
    if (/^\d+$/.test(value)) return Number(value);
    return value;
}

const isProduction = process.env.NODE_ENV === 'production';

const LOG_LEVELS = ['trace', 'debug', 'info', 'warn', 'error', 'fatal', 'silent'] as const;
type LogLevel = (typeof LOG_LEVELS)[number];

function logLevel(): LogLevel {
    const value = process.env.LOG_LEVEL?.trim();
    if (!value) return isProduction ? 'info' : 'debug';
    const level = LOG_LEVELS.find((l) => l === value);
    if (!level) throw new Error(`LOG_LEVEL must be one of ${LOG_LEVELS.join(', ')}`);
    return level;
}

const DEFAULT_CORS_ORIGINS = ['http://localhost:8081', 'http://localhost:5173'];

function corsOrigins(): string[] {
    const value = process.env.CORS_ORIGINS?.trim();
    if (!value) return DEFAULT_CORS_ORIGINS;
    if (value === '*') throw new Error('CORS_ORIGINS=* allows every website to call the API from a signed-in browser; list the allowed origins instead');
    return value.split(',').map((o) => o.trim()).filter(Boolean);
}

export type EmailConfig = { resendApiKey: string; from: string };

function emailConfig(): EmailConfig | undefined {
    const resendApiKey = process.env.RESEND_API_KEY?.trim() || undefined;
    const from = process.env.EMAIL_FROM?.trim() || undefined;
    if (isProduction && !resendApiKey) throw new Error('RESEND_API_KEY must be set in production so players receive their email codes');
    if (!resendApiKey) return undefined;
    if (!from) throw new Error('EMAIL_FROM must be set when RESEND_API_KEY is set, e.g. "Idlesmith <noreply@idlesmith.app>"');
    return { resendApiKey, from };
}

export const env = {
    port: Number(process.env.API_PORT ?? 3000),
    databaseUrl: required('DATABASE_URL'),
    enableJobs: process.env.ENABLE_JOBS !== 'false',
    trustProxy: trustProxy(),
    corsOrigins: corsOrigins(),
    isProduction,
    logLevel: logLevel(),
    expoAccessToken: process.env.EXPO_ACCESS_TOKEN?.trim() || undefined,
    email: emailConfig(),
};
