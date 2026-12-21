# Production readiness plan: API (step 2)

Goal: one Docker image that, on start, safely migrates the database, syncs the game data, then serves the API, ready for AWS (ECS Fargate or Lightsail) behind Cloudflare. Plus the admin panel hosted on Cloudflare.

## What exists today

| Area | Current state | Production gap |
| --- | --- | --- |
| Build | `tsup` bundles `src/index.ts` (with `@idlerpg/shared` inlined) into `dist/index.js`; `npm start` runs it | Only the server is built: migrate, seed and set-role still need `tsx` (a dev dependency) |
| Docker | `Dockerfile.dev` on `node:22-alpine`, runs `tsx watch` | No production image. `bcrypt` ships no Alpine (musl) binary, so Alpine would need a compiler toolchain |
| Migrations | 55 Drizzle SQL migrations in `apps/api/drizzle`, journal in sync; local DB has all 55 applied (no `db:push` drift) | Applied with `drizzle-kit migrate` (dev dependency). Integration tests already use the runtime migrator from `drizzle-orm`, which works in production |
| Seeding | `seed()` in `src/db/seedData.ts` upserts rarities, categories, equipment types, actions, resources, slots, equipment, stats, recipes and gathering groups from `packages/shared`, in one transaction, and deletes catalog rows that were removed from shared | Has to run on every deploy so the database matches the game data in the code. Only runnable with `tsx` |
| Seed safety | Player tables reference catalog rows with `onDelete: restrict` | Removing an item players still own makes the seed fail and roll back. Good: the deploy fails loudly instead of corrupting data |
| Config | `env.ts` validates `DATABASE_URL`, `TRUST_PROXY` (hop count), `CORS_ORIGINS`, Resend, log level; production requires `RESEND_API_KEY` | No TLS for the database: RDS for Postgres 16 forces SSL by default. `CODE_SECRET` is read with `process.env.CODE_SECRET!` in `auth.crypto.ts` and never validated: if it's missing the server starts, then every email code request crashes |
| Health | `GET /api/health` pings the DB, 200 or 503 | Fine for the load balancer health check |
| Shutdown | SIGTERM closes the server, stops jobs, ends the pool, 10s timeout | Fine for ECS rolling deploys |
| Jobs | 7 interval jobs in-process (`ENABLE_JOBS`), state changes guarded by row and advisory locks | During a rolling deploy two containers briefly run jobs together; locks make that safe. Keep one task at first |
| Logging | pino JSON in production (pretty only in dev) | Fine for CloudWatch |
| Admin | Vite app, `VITE_API_URL` at build time, `BrowserRouter` | Not hosted |

## Decisions

- Migrations and the seed run **on container start**, under a Postgres advisory lock, before the server listens.
- `api.idlesmith.app` is **proxied by Cloudflare** → `TRUST_PROXY=2` (Cloudflare + load balancer).
- The **admin panel is hosted** on Cloudflare Workers at `admin.idlesmith.app`.
- Making an account admin uses the **bundled set-role script**, run as a one-off command.

## Implementation

### 1. Production entry points (apps/api)
- `src/db/migrate.ts`: take `pg_advisory_lock`, run the `drizzle-orm` migrator on `./drizzle`, run `seed()`, release, exit non-zero on failure. Logs through pino.
- `tsup.config.ts`: build three entries: `index`, `migrate`, `setRole` → `dist/`.
- Scripts: `start:prod` = `node dist/migrate.js && node dist/index.js`; keep `db:migrate` / `db:seed` for local use.
- Resolve the migrations folder relative to the built file so it works from `dist/`.

### 2. Database TLS
- New `DATABASE_SSL` setting: `off` (local/CI default), `require`, or `verify` (default in production).
- `verify` uses the Amazon RDS CA bundle, downloaded into the image at build time, with `rejectUnauthorized: true`.
- Used by both the app pool and the migrate step.

### 3. Config hardening (`env.ts`)
- Move `CODE_SECRET` into `env.ts` as required (min 32 characters) and use it from there in `auth.crypto.ts`.
- Production requires `CORS_ORIGINS` (no localhost fallback in production), and a database SSL mode.
- Document `TRUST_PROXY=2` for Cloudflare + ALB.
- Fail fast with clear messages, matching the existing style.

### 4. Production Dockerfile (`apps/api/Dockerfile`)
- Multi-stage on `node:22-bookworm-slim` (glibc, so `bcrypt`'s prebuilt binary works).
- Build stage: `npm ci` for the api + shared workspaces, `tsup` build.
- Runtime stage: `npm ci --omit=dev --workspace apps/api`, copy `dist/` and `drizzle/`, RDS CA bundle, `NODE_ENV=production`, non-root `node` user, `EXPOSE 3000`, `HEALTHCHECK` on `/api/health`, `CMD` = `start:prod`.
- Tighten `.dockerignore` (site, admin, tests, `.env*`).

### 5. Local production rehearsal
- `docker-compose.prod.yml` (or a profile) running the production image against local Postgres with `DATABASE_SSL=off`.
- Verify: fresh DB migrates + seeds, a restart is a no-op, two containers starting at once don't double-migrate, `/api/health` is 200, SIGTERM shuts down cleanly, image size is reasonable.

### 6. CI
- Add a job that builds the production image (no push), so a broken Dockerfile fails CI.
- Add an integration test for the migrate entry: fresh DB → migrated + seeded; second run changes nothing.

### 7. Admin panel hosting
- `apps/admin/wrangler.jsonc` like the site (assets from `dist`, SPA fallback), Worker name `idlesmith-admin`.
- Build with `VITE_API_URL=https://api.idlesmith.app/api` set as a build variable in Cloudflare.
- Add `public/_headers` (no framing, no indexing: `X-Robots-Tag: noindex`).
- API `CORS_ORIGINS=https://admin.idlesmith.app`. The mobile app isn't a browser, so it needs no CORS entry.
- Optional, recommended: put `admin.idlesmith.app` behind Cloudflare Access (free for small teams) so only your email can even load it. The API still enforces the admin role either way.

### 8. Docs
- `.env.example`: the new production variables.
- A short `apps/api/DEPLOY.md`: required env vars, how to build and run the image, how to run set-role in production (`node dist/setRole.js <email> admin` as a one-off task), and the migration/seed behaviour.

## Out of scope (step 3, AWS)
RDS, ECR, ECS/Lightsail, secrets, ACM certificate, DNS, CloudWatch 30-day retention, billing alarm, and CI that pushes and deploys the image.

## Risks
- Removing an item from `packages/shared` that players still own fails the deploy (by design). Removals need a data migration first.
- A slow migration blocks startup; the health check grace period on AWS must cover it (set ~120s).
