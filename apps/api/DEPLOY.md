# Deploying the API

## The image

```bash
docker build -f apps/api/Dockerfile -t idlesmith-api .
```

Built from the repository root. Runs as the `node` user on port 3000, with `NODE_ENV=production`.

On every start the container:

1. Takes a Postgres advisory lock, so only one container migrates at a time.
2. Applies any new migrations from `apps/api/drizzle`.
3. Syncs the game data (items, recipes, gathering groups…) from `packages/shared` into the database.
4. Starts the API.

If step 2 or 3 fails the container exits and the old version keeps serving. Removing an item from `packages/shared` that players still own makes step 3 fail on purpose: write a data migration first.

The health check is `GET /api/health` (200 when the database is reachable, 503 otherwise). Give it a start period of about 120 seconds so migrations have time to run.

## Environment variables

| Variable | Required | Value |
| --- | --- | --- |
| `DATABASE_URL` | yes | `postgres://user:password@host:5432/db`, without `sslmode` |
| `DATABASE_SSL` | no | `verify` (default in production), `require`, or `off` |
| `CODE_SECRET` | yes | At least 32 characters: `openssl rand -base64 48` |
| `CORS_ORIGINS` | yes | `https://admin.idlesmith.app` |
| `TRUST_PROXY` | yes | `2` (Cloudflare proxy + AWS load balancer) |
| `RESEND_API_KEY` | yes | Resend API key |
| `EMAIL_FROM` | yes | `Idlesmith <noreply@idlesmith.app>` |
| `EXPO_ACCESS_TOKEN` | no | Only if Expo push security is turned on |
| `LOG_LEVEL` | no | Defaults to `info` |
| `ENABLE_JOBS` | no | Defaults to `true`; background jobs are safe to run on more than one container |

`DATABASE_SSL_CA_FILE` is already set by the image to the Amazon RDS certificate bundle.

## Make an account admin

Run a one-off container (an ECS one-off task on AWS) with the same environment and this command:

```bash
node dist/setRole.js you@example.com admin
```

## Rehearse locally

```bash
npm run prod:rehearsal
```

Starts a fresh Postgres and two production containers at once on http://localhost:3002. Stop it and delete its database with:

```bash
npm run prod:rehearsal:down
```

## Admin panel

Cloudflare Workers, like the site:

| Field | Value |
| --- | --- |
| Project name | `idlesmith-admin` |
| Build command | `npm run build -w apps/admin` |
| Deploy command | `npx wrangler deploy --config apps/admin/wrangler.jsonc` |
| Build variables | `NODE_VERSION=22`, `VITE_API_URL=https://api.idlesmith.app/api` |
| Custom domain | `admin.idlesmith.app` |

Recommended: put `admin.idlesmith.app` behind Cloudflare Access (Zero Trust → Access → Applications) so only your email can load it.
