# Idlesmith architecture

This document explains how Idlesmith is built and why. For a shorter overview, see the [README](../README.md).

- [System overview](#system-overview)
- [Monorepo and shared game data](#monorepo-and-shared-game-data)
- [API design](#api-design)
- [The server decides every outcome](#the-server-decides-every-outcome)
- [Concurrency and correctness](#concurrency-and-correctness)
- [The gold economy](#the-gold-economy)
- [Idle time is calculated, not simulated](#idle-time-is-calculated-not-simulated)
- [Background jobs](#background-jobs)
- [Auth and security](#auth-and-security)
- [Notifications](#notifications)
- [Observability](#observability)
- [Clients](#clients)
- [Infrastructure](#infrastructure)
- [CI/CD](#cicd)
- [Testing strategy](#testing-strategy)
- [Trade-offs and roadmap](#trade-offs-and-roadmap)

## System overview

```mermaid
flowchart LR
    subgraph Clients
        Mobile["Mobile app<br/>Expo · iOS, Android, web"]
        Admin["Admin dashboard<br/>React + Vite"]
        Site["Marketing site<br/>React + Vite"]
    end

    subgraph Cloudflare
        Tunnel["Cloudflare Tunnel<br/>api.idlesmith.app"]
        Pages["Workers static assets<br/>idlesmith.app · admin"]
    end

    subgraph AWS["AWS · one EC2 Graviton instance"]
        direction TB
        API["API container<br/>Node + Express"]
        DB[("PostgreSQL 16<br/>container")]
        CFD["cloudflared<br/>container"]
        CFD --> API --> DB
    end

    subgraph AWSServices["AWS services"]
        ECR["ECR<br/>API images"]
        SSM["Systems Manager<br/>deploys, shell, Parameter Store"]
        S3["S3<br/>database backups"]
        CW["CloudWatch Logs"]
    end

    Resend["Resend<br/>email"]
    Expo["Expo Push"]

    Mobile -- "REST + bearer token" --> Tunnel
    Admin -- "REST + bearer token" --> Tunnel
    Tunnel -. "outbound-only tunnel" .- CFD
    Admin --- Pages
    Site --- Pages

    API --> Resend
    API --> Expo
    AWS --> CW
    AWS --> S3
    ECR --> AWS
    SSM --> AWS
```

The system is three clients and one API. The API is the only thing that touches the database, and it decides every game outcome. The production server has no inbound ports open: traffic arrives through an outbound Cloudflare Tunnel, and operators and deploys reach the box through AWS Systems Manager.

## Monorepo and shared game data

The repo is an npm workspaces monorepo:

| Workspace | Role |
| --- | --- |
| `apps/mobile` | Expo app for iOS, Android and the web |
| `apps/api` | Express REST API, background jobs, migrations |
| `apps/admin` | Internal dashboard for economy health and moderation |
| `apps/site` | Public site with privacy, terms, rules, support and account deletion pages |
| `packages/shared` | Game data, balance formulas, API types and error codes |

**Game data is code.** Every resource, recipe, rarity, gathering spot, equipment piece, action and quest is defined in TypeScript in `packages/shared/src/gameData`. Most content is generated from one tier table (`tiers.ts`), which maps five tiers to their materials (Iron to Magmite ore, Pine to Ash logs, and so on) and level requirements. Recipes and equipment stats are derived from it, so adding a tier or rebalancing one is a small change.

The API seeds this data into Postgres on startup, and both apps import the same definitions. That gives three things:

- Ids such as `ResourceId` are literal union types, so a typo in either app fails the typecheck.
- Formulas such as XP curves, listing fees, swap quotes and rarity odds are written once and used by both the server and the UI that previews them.
- Unit tests in `packages/shared/tests` check the data itself: every recipe input exists, quests reference real items, rarity odds add up, and so on.

## API design

The API is split into feature modules in `apps/api/src/modules`: auth, task, inventory, equipment, market, quest, lottery, notification, progress, stats, catalog, economy, globalEffect, admin and health. Every module has the same layers:

```
routes      → URL, middleware and rate limits
controllers → parse and validate input, shape the response
services    → game rules and transactions
repositories→ Drizzle queries, one function per query
```

Services take an optional `conn` (a database connection or open transaction). This lets one service call another inside the same transaction. For example, filling a market order calls the inventory service to move gold and items, and the quest service to record progress, all in one commit.

Requests pass through a middleware chain: a global per-IP rate limiter, then `requireAuth` → `requireNotBanned` → `requireVerified`, and `requireRole("admin")` for admin routes. Each route also has its own per-user rate limit, sized to what it does (reads, heavy reads, actions, market writes, profile updates).

Errors are typed. Services throw `HttpError`s with a stable string code (for example `listing_does_not_have_enough_items`), which the shared package also exports so the app can turn a code into a friendly message.

Request bodies are checked by a small validation library in `src/validation`, which is covered by its own tests.

The schema lives in `src/db/schema.ts` (38 tables), and changes are applied as numbered drizzle-kit migrations (54 so far). Some of these are data migrations, for example rescaling XP when the curve changed, or renaming items while keeping players' inventories.

## The server decides every outcome

The client never sends a result, only an intent: "start this task", "claim", "fill this listing". The server then:

- rolls rarity with weighted odds (Common to Mythical, odds from 1,000,000 down to 1)
- works out yield and XP from the player's equipped gear, active rotation and global effects
- checks inventory space, gold and level requirements
- writes every change in one transaction

The app only shows what the server returns. This closes off the usual cheats in idle games, such as editing local state or changing the device clock.

## Concurrency and correctness

A player economy breaks quickly if two requests can spend the same gold or sell the same item. The API uses several Postgres features to prevent that:

| Problem | How it's handled |
| --- | --- |
| Two requests from one player at once (double claim, double spend) | `lockUser()` takes a transaction-scoped advisory lock on the user id (`pg_advisory_xact_lock`), so one player's writes happen one at a time |
| Many buyers filling the same listing | The listing row is locked with `SELECT … FOR UPDATE` and the remaining quantity is checked again after the lock |
| Background jobs sweeping expired listings while players trade | Batches are selected with `FOR UPDATE SKIP LOCKED`, so a job never waits on, or fights with, a live request |
| Matching a new order against the book | Opposing orders are locked in batches with `SKIP LOCKED` and filled at the resting order's price |
| Serialization failures and deadlocks | `withTransaction()` retries on Postgres `40001` and `40P01` with exponential backoff and jitter, and logs every retry |
| Two API instances running migrations on boot | A session-level advisory lock around migrate-and-seed |
| Two instances running the same aggregation job | `pg_try_advisory_xact_lock`: the second instance skips the run instead of waiting |

Invariants are also enforced in the schema with `CHECK` constraints, for example a ledger balance can never be negative, a ban needs a ban time, and rarity odds must be positive. A bug in the service layer then becomes a failed transaction instead of corrupt data.

These are tested against a real database. The integration suite starts 8 buyers at once against a listing of 10 items, each trying to buy 3, and checks that exactly 3 succeed, exactly 9 items move, the seller is paid exactly once, and the total number of items that exist doesn't change. See [Testing strategy](#testing-strategy).

`docker-compose.prod.yml` has a `two-instances` profile that runs two API containers against one database, to rehearse multi-instance behaviour locally before it's needed in production.

## The gold economy

**Market.** Players post buy and sell orders for any item and rarity. A new order first matches against the opposing side of the book, and anything left rests as a listing for 7 days. Selling costs a 2% listing fee. Buy orders hold their gold in escrow, so a buyer can't spend the same gold twice, and cancelling refunds only the unfilled part. Expired listings are settled by a background job. There is also an instant "swap" between items: the quote is worked out from the order book by a shared function, with a 1% fee. Price history and recent trades come from the `trades` table, which has covering indexes for those queries.

**Gold ledger.** Every gold change goes through the inventory service and writes a row to `goldLedger`: one of 14 types (vendor sale, quest reward, listing fee, escrow and refund, purchase, sale, swap fee, lottery ticket and payout, inventory upgrade, avatar change and others), amount, balance after the change, and a reference id. This gives a full audit trail for every player.

**Reconciliation.** A job rolls the ledger up into `dailyGoldFlow` and the trades into `dailyItemMarketStats`, then writes a `dailyEconomySnapshot` that compares:

- the sum of all players' gold, against
- the sum of every ledger entry ever written.

If the two differ, gold was created or destroyed without being recorded, and the admin dashboard shows the difference as "gold unaccounted". The aggregation runs in a `REPEATABLE READ` transaction, so every number in a snapshot comes from the same moment. It also rebuilds only the days since the last run, plus yesterday to catch late writes.

**Sinks and faucets.** The admin dashboard charts gold in and out by category over time, total supply, the most-traded items, and per-item price and trader charts. This is how balance changes get judged.

**Lottery.** An hourly job opens a lottery and another draws finished ones every 30 seconds. Ticket purchases and draws run in transactions with row locks, and the pot is frozen when the draw happens.

## Idle time is calculated, not simulated

Nothing ticks on the server while a player is away. A task stores its start, `lastClaimedAt` and its rotation of actions. When the player claims:

1. `elapsed = min(now, start + 48h) − lastClaimedAt`
2. `cycles = floor(elapsed / cycleLength)`, where cycle length comes from the base time and gear
3. Rewards are rolled for `cycles` cycles in one go, and `lastClaimedAt` moves forward by exactly `cycles × cycleLength`, so leftover time carries over to the next claim.

For crafting, the number of crafts is also limited by the inputs the player still has. A job expires tasks older than 48 hours in batches, claims what they earned, and leaves a notification. Another job claims craft runs a minute after their last craft is due and leaves a notification, so an open app gets to claim its own first. A server with thousands of idle players does the same amount of work as one with none, until those players come back.

## Background jobs

Jobs are plain objects (`{ name, intervalMs, run }`) declared by each module and started by a small scheduler in `src/jobs`:

| Job | Interval | What it does |
| --- | --- | --- |
| `expire-overdue-tasks` | 1 min | Claims and ends tasks past 48 hours |
| `finish-completed-crafts` | 1 min | Claims and ends craft runs that are done |
| `settle-expired-listings` | 1 min | Returns items or escrowed gold from expired orders |
| `send-pending-pushes` | 5 s | Sends push notifications for new notifications |
| `delete-expired-notifications` | 1 h | Cleans up old notifications |
| `create-lottery` / `draw-lottery` | 1 h / 30 s | Runs the lottery |
| `aggregate-economy-stats` | 1 min | Ledger and trade rollups, reconciliation snapshot |

The scheduler uses `setTimeout` after each run finishes, so a slow run never overlaps the next one. Each run gets its own child logger with a `runId`. On `SIGTERM` the process stops taking requests, waits for running jobs to finish, closes the database pool and exits, with a 10-second hard limit. Jobs can be switched off per instance with an environment variable, and every job is safe to run on more than one instance because of the locking described above.

## Auth and security

- Email and password sign-up. Passwords are hashed with **bcrypt** (12 rounds).
- **Session tokens** are 32 random bytes. Only a SHA-256 hash is stored, so a database leak doesn't leak working sessions. Sessions last 30 days and refresh once a day.
- **Email verification and password reset** use 6-digit codes sent through Resend. Codes are stored as HMACs, compared in constant time, expire after 10 minutes, and allow 5 attempts with a resend cooldown.
- Verification is enforced on the server (`requireVerified`), not just in the app.
- **Roles and bans:** an admin role checked by middleware, and timed or permanent bans with a reason, issued from the dashboard.
- **Usernames** are unique and checked with a profanity filter.
- **Account deletion** needs the password and is also offered on the public site, as the app stores require.
- **Rate limits** per IP and per user, with separate budgets for login, sign-up, email, reads, writes and admin actions.
- **Admin dashboard** is served with a strict Content Security Policy, HSTS, `X-Frame-Options: DENY` and `noindex`.
- The API trusts a configured number of proxy hops (`trust proxy`), so rate limits see the real client IP behind Cloudflare.

## Notifications

Game events (task expired, crafting finished, order filled or expired, lottery drawn, quest unlocked, announcements) are written to a `notification` table in the same transaction as the event. The app shows them as modals when it next opens.

Creating a global effect writes one notification shared by all players, in the same transaction. It stays hidden until the effect starts, expires when the effect ends, and is removed if the effect is deleted. Each player dismisses it separately, and it is shown in the app only, never pushed.

A separate job sends push notifications through the Expo Push service in chunks, records that each was sent, and deletes device tokens that Expo reports as `DeviceNotRegistered`. Because the notification is written in the same transaction and pushed afterwards, a push is never sent for an event that rolled back.

## Observability

- Structured JSON logs with **pino** and pino-http.
- A per-request logger is kept in `AsyncLocalStorage`, so a log line deep in a service carries the request's id, user and route without being passed down by hand.
- Background jobs get the same treatment, with a `job` name and `runId`.
- In production, container logs go to **CloudWatch Logs** through Docker's `awslogs` driver.
- `/api/health` pings the database and is used by the Docker `HEALTHCHECK`, so the tunnel only starts once the API is healthy.

## Clients

**Mobile (`apps/mobile`).** Expo SDK 58, React Native 0.88 and React 19, using Expo Router with protected route groups (`(onboarding)`, `(auth)`, `(game)`, plus a banned screen), all decided by one gate hook.

- State lives in about 20 small stores built on a 30-line `createStore` + `useSyncExternalStore` helper, with selectors so components only re-render when their slice changes.
- Styling is NativeWind (Tailwind for React Native), with a shared pixel-art theme.
- Reanimated drives the animations and react-native-svg draws the price charts.
- The API client adds the bearer token, a 15-second timeout and typed `ApiError`s, and sends the user back to sign-in on a 401 or ban.
- Retries use exponential backoff.
- Tokens are kept in `expo-secure-store`.
- Builds and store submission go through **EAS**.

**Admin (`apps/admin`).** React, Vite, Tailwind, React Router and Recharts. Pages: economy overview, item market, player search and detail (profile, gold ledger, inventory, listings, trades, bans), and global effects (time-limited server-wide boosts). Hosted on Cloudflare Workers static assets.

**Site (`apps/site`).** A small React + Vite site served by a Cloudflare Worker, which returns a real 404 for unknown asset paths instead of the SPA fallback.

## Infrastructure

Production runs on one **AWS EC2 Graviton (arm64)** instance with Docker Compose (`deploy/ec2/compose.yml`):

| Container | Notes |
| --- | --- |
| `db` | Postgres 16 with memory settings tuned for the instance, memory limit, health check, named volume |
| `api` | Image pulled from ECR. Runs migrations, then starts the server. Health check on `/api/health` |
| `cloudflared` | Cloudflare Tunnel. Starts only after the API is healthy |

Design choices:

- **No inbound ports.** Public traffic arrives through the outbound tunnel. Shell access is through **SSM Session Manager**, not SSH.
- **Secrets in Parameter Store.** `deploy.sh` reads `SecureString` parameters at deploy time and writes `0600` env files. Nothing secret is in the repo or the image.
- **Backups.** `backup.sh` runs `pg_dump` (custom format, compressed), checks the dump can be read back, and uploads it to **S3**, where a lifecycle rule keeps 30 days. It runs daily and before every deploy. `restore.sh` restores from one.
- **Container images.** Multi-stage `Dockerfile`: production dependencies only, runs as the non-root `node` user, built for `linux/arm64`, labelled with the git commit and version.

## CI/CD

```mermaid
sequenceDiagram
    autonumber
    actor Dev as Developer
    participant GH as GitHub Actions
    participant AWS as AWS STS (OIDC)
    participant ECR as Amazon ECR
    participant SSM as Systems Manager
    participant EC2 as EC2 host

    Dev->>GH: git push tag v1.2.3
    GH->>GH: check the tag is a semver version
    GH->>AWS: assume deploy role with GitHub OIDC token
    AWS-->>GH: short-lived credentials
    GH->>ECR: does image v1.2.3 already exist?
    alt not built yet
        GH->>GH: build arm64 image (layer cache)
        GH->>ECR: push image
    end
    GH->>SSM: send-command: fetch deploy scripts at that commit, run deploy.sh
    SSM->>EC2: run deploy.sh
    EC2->>EC2: read Parameter Store, write env files
    EC2->>EC2: pg_dump to S3 (pre-deploy backup)
    EC2->>EC2: docker compose up --wait
    EC2-->>SSM: output and exit status
    GH->>SSM: poll until finished, print server output
```

**Continuous integration** (`.github/workflows/ci.yml`) runs on every push and pull request to `main`, as three parallel jobs:

1. **check:** generate Expo Router types, then typecheck, lint and unit test every workspace, and build the API and admin dashboard.
2. **integration:** run the API integration suite against a Postgres 16 service container.
3. **api-image:** build the production Docker image with GitHub Actions layer caching.

**Deployment** (`.github/workflows/deploy-api.yml`) runs when a `v*` tag is pushed:

- Authenticates to AWS with **GitHub OIDC**, so there are no long-lived AWS keys in GitHub. The trust policy is pinned to this repository.
- Reuses the image if that tag was already built. **Rolling back** is running the workflow manually with an older tag.
- Deploys through **SSM Run Command** instead of SSH, fetching the deploy scripts from the tagged commit so the server scripts always match the code.
- If `compose up --wait` fails, the script prints recent logs, stops the new API container and fails the workflow.
- Deploys never run at the same time (`concurrency: deploy-api`).

## Testing strategy

| Layer | Tool | What it covers |
| --- | --- | --- |
| Shared game data | Vitest | Data integrity, XP curve, rarity odds, swap quotes, effects, slot rules, bans |
| API unit | Vitest | Validation, auth middleware guards, email templates |
| API integration | Vitest + real Postgres | Market (matching, escrow, cancellation, racing buyers), email codes, migrate and seed |
| Types | `tsc` | Every workspace, including typed Expo Router routes |

Integration tests run the real migrations and seed against a real database. A guard refuses to run unless the database name ends in `_test`, because every test wipes player data. Factories create players with given gold and items, and helpers check invariants such as total gold and total items in existence before and after.

## Trade-offs and roadmap

These are deliberate choices for the current scale, and what would change as it grows.

| Today | Why | Next step |
| --- | --- | --- |
| Postgres in a container on the same instance as the API | Cheapest setup that still has backups and restores. One box is easy to reason about | Move to RDS (the image already includes the RDS CA bundle and supports TLS) |
| Rate limits kept in memory, per instance | Simple and fast with one instance | Move to Postgres or Redis before running more than one instance |
| AWS resources set up by hand, following a written runbook | Quick to iterate while the setup was still changing | Codify in AWS CDK or CloudFormation |
| Jobs run in the API process | No extra service to run. Locking makes them safe on more than one instance | Split into a worker process if jobs start competing with requests |
| One region, one instance | Matches current traffic | Load balancer and a second instance once rate limits are shared |
| Mobile app not yet released | API is live in production. EAS builds and store listings are in progress | Store release |
