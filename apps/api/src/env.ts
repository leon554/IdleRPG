import fs from 'node:fs';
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
    if (!value && isProduction) throw new Error('CORS_ORIGINS must be set in production, e.g. "https://admin.idlesmith.app"');
    if (!value) return DEFAULT_CORS_ORIGINS;
    if (value === '*') throw new Error('CORS_ORIGINS=* allows every website to call the API from a signed-in browser; list the allowed origins instead');
    return value.split(',').map((o) => o.trim()).filter(Boolean);
}

const MIN_PRODUCTION_CODE_SECRET_LENGTH = 32;

function codeSecret(): string {
    const value = required('CODE_SECRET');
    if (isProduction && value.length < MIN_PRODUCTION_CODE_SECRET_LENGTH) {
        throw new Error(`CODE_SECRET must be at least ${MIN_PRODUCTION_CODE_SECRET_LENGTH} characters in production; generate one with "openssl rand -base64 48"`);
    }
    return value;
}

const DATABASE_SSL_MODES = ['off', 'require', 'verify'] as const;
type DatabaseSslMode = (typeof DATABASE_SSL_MODES)[number];

export type DatabaseSsl = false | { rejectUnauthorized: boolean; ca?: string };

function databaseUrl(): string {
    const value = required('DATABASE_URL');
    if (/[?&](sslmode|ssl)=/i.test(value)) throw new Error('Remove sslmode/ssl from DATABASE_URL; set DATABASE_SSL to off, require or verify instead');
    return value;
}

function databaseSslMode(): DatabaseSslMode {
    const value = process.env.DATABASE_SSL?.trim();
    if (!value) return isProduction ? 'verify' : 'off';
    const mode = DATABASE_SSL_MODES.find((m) => m === value);
    if (!mode) throw new Error(`DATABASE_SSL must be one of ${DATABASE_SSL_MODES.join(', ')}`);
    return mode;
}

function databaseSsl(): DatabaseSsl {
    const mode = databaseSslMode();
    if (mode === 'off') return false;
    if (mode === 'require') return { rejectUnauthorized: false };
    const caFile = process.env.DATABASE_SSL_CA_FILE?.trim();
    if (!caFile) throw new Error('DATABASE_SSL=verify needs DATABASE_SSL_CA_FILE, the path to the database certificate bundle');
    return { rejectUnauthorized: true, ca: fs.readFileSync(caFile, 'utf8') };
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
    databaseUrl: databaseUrl(),
    databaseSsl: databaseSsl(),
    codeSecret: codeSecret(),
    enableJobs: process.env.ENABLE_JOBS !== 'false',
    trustProxy: trustProxy(),
    corsOrigins: corsOrigins(),
    isProduction,
    logLevel: logLevel(),
    expoAccessToken: process.env.EXPO_ACCESS_TOKEN?.trim() || undefined,
    email: emailConfig(),
};
