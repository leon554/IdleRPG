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

const DEFAULT_CORS_ORIGINS = ['http://localhost:8081', 'http://localhost:5173'];

function corsOrigins(): string[] {
    const value = process.env.CORS_ORIGINS?.trim();
    if (!value) return DEFAULT_CORS_ORIGINS;
    if (value === '*') throw new Error('CORS_ORIGINS=* allows every website to call the API from a signed-in browser; list the allowed origins instead');
    return value.split(',').map((o) => o.trim()).filter(Boolean);
}

export const env = {
    port: Number(process.env.API_PORT ?? 3000),
    databaseUrl: required('DATABASE_URL'),
    enableJobs: process.env.ENABLE_JOBS !== 'false',
    trustProxy: trustProxy(),
    corsOrigins: corsOrigins(),
};
