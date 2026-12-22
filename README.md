# Idlesmith (IdleRPG)

[![CI](https://github.com/leon554/IdleRPG/actions/workflows/ci.yml/badge.svg)](https://github.com/leon554/IdleRPG/actions/workflows/ci.yml)

A pixel-art idle RPG with a player-driven economy, built solo as a full-stack TypeScript monorepo: an Expo mobile app, a Node API, an admin dashboard and a marketing site. Gather, craft and trade with other players. Your tasks keep running while you're away.

**Status:** the API runs in production on AWS at `api.idlesmith.app`. The iOS and Android release is in progress. · [idlesmith.app](https://idlesmith.app)

<p align="center">
  <img src="docs/images/mobile-home.png" width="200" alt="Home screen with player card, global effects, the current quest and skill groups" />
  <img src="docs/images/mobile-inventory.png" width="200" alt="Inventory with items, quantities and rarity bars" />
  <img src="docs/images/mobile-market.png" width="200" alt="Player market with best buy and sell prices per item" />
  <img src="docs/images/mobile-price-history.png" width="200" alt="Item price history chart with recent trades" />
</p>
<p align="center">
  <img src="docs/images/admin-economy.png" width="820" alt="Admin economy dashboard with gold created vs sunk and the integrity check" />
</p>
<p align="center"><sub>Admin economy dashboard on a local dev database. The integrity warning is real: this database holds gold that was never recorded in the ledger, and the reconciliation catches it.</sub></p>
<p align="center">
  <img src="docs/images/admin-item-market.png" width="820" alt="Admin item market page with price range, volume and unique traders per day" />
</p>

## Engineering highlights

- **Server-authoritative game economy.** Every rarity roll, trade and gold change happens in a Postgres transaction on the server. The client only sends intents, which closes off the usual idle-game cheats.
- **Concurrency-safe trading.** Advisory locks, `SELECT … FOR UPDATE`, `SKIP LOCKED` job sweeps, and retry with backoff on serialization failures. Integration tests race 8 buyers against one listing and check that no items or gold are created or lost.
- **Auditable gold ledger.** Every gold movement is recorded with its balance after the change. A reconciliation job compares total player gold with the ledger and flags any difference on the admin dashboard.
- **Production on AWS with no open ports.** Graviton EC2, Docker Compose, Cloudflare Tunnel, SSM Session Manager, Parameter Store secrets, CloudWatch logs, and daily and pre-deploy backups to S3.
- **Tag-based deploys with no long-lived keys.** GitHub Actions uses OIDC to assume a deploy role, builds an arm64 image to ECR and deploys through SSM Run Command. Rolling back means redeploying an older tag.
- **One source of truth for game data.** Every item, recipe, quest and formula lives in a shared TypeScript package. Most of it is generated from a single tier table, seeded into Postgres and type-checked in both apps.
- **Built to scale out.** Background jobs and migrations are safe on more than one instance because of advisory locks, and there's a two-instance compose profile for rehearsing it.

**By the numbers:** 5 workspaces · ~26k lines of TypeScript · 38 tables and 54 migrations · ~250 tests · 15 API feature modules · 6 background jobs

## The game

**Core loop.** Start a task, leave, and come back to claim what it produced. There are ten skills: four gathering skills (Mining, Logging, Foraging, Hunting) and six crafting skills (Smithing, Woodworking, Tooling, Tailoring, Leatherworking, Jewelcrafting). Raw materials become bars, planks, cloth and leather, and those become tools, armour and jewellery across five tiers. Tasks keep running for up to 48 hours offline.

**Rarity and gear.** Every item rolls one of six rarities, from Common to Mythical. A task runs a *rotation* of actions (Power Strike, Precise Strike, Bountiful Hit, Careful Strike) that turns your gear's stats into progress, quality and yield. Each skill has its own tool, armour and jewellery slots.

**Economy.** A player market with buy and sell orders, order matching, escrowed buy orders, instant swaps, price-history charts and a 10% listing fee. There's also a vendor, an recurring lottery and server-wide boosts.

**Progression.** Skills level to 99, there's a top-100 leaderboard, quest chains with rewards, and push notifications for finished tasks, filled orders and lottery results.

## Architecture

```mermaid
flowchart LR
    subgraph Clients
        Mobile["Mobile app<br/>Expo · iOS, Android, web"]
        Admin["Admin dashboard<br/>React + Vite"]
        Site["Marketing site<br/>Cloudflare Worker"]
    end

    Tunnel["Cloudflare Tunnel"]

    subgraph EC2["AWS EC2 Graviton · Docker Compose"]
        direction TB
        API["Express API<br/>feature modules + jobs"]
        DB[("PostgreSQL 16")]
        API --> DB
    end

    Shared["packages/shared<br/>game data, formulas, types"]
    AWS["ECR · SSM · Parameter Store<br/>S3 backups · CloudWatch"]
    Ext["Resend email<br/>Expo Push"]

    Mobile -- "REST + bearer token" --> Tunnel
    Admin -- "REST + bearer token" --> Tunnel
    Tunnel --> API
    API --> Ext
    EC2 --- AWS
    Shared -. "imported by" .-> Mobile
    Shared -. "imported by" .-> Admin
    Shared -. "imported and seeded by" .-> API
```

- **API:** 15 feature modules, each split into routes → controllers (validation) → services (rules and transactions) → repositories (Drizzle queries). Services share one transaction when they call each other.
- **Idle time is calculated, not simulated.** On claim, the server works out how many whole cycles fit into the time since the last claim (capped at 48 hours) and rolls them all at once. An idle player costs nothing.
- **Background jobs:** task expiry, listing settlement, push delivery, the lottery and economy rollups. Each run is logged separately, and shutdown waits for running jobs to finish.
- **Auth:** bcrypt passwords, session tokens stored only as SHA-256 hashes, HMAC email codes compared in constant time, server-side verification, roles and bans, and per-IP and per-user rate limits.
- **Mobile:** Expo Router with protected route groups, small selector-based stores on `useSyncExternalStore`, NativeWind, Reanimated, SVG charts, EAS builds.

The full write-up, with sequence diagrams, locking strategy and trade-offs, is in **[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)**.

## Infrastructure and delivery

```mermaid
flowchart LR
    PR["Push / PR to main"] --> CI["CI<br/>typecheck · lint · unit tests<br/>integration tests on Postgres<br/>Docker image build"]
    Tag["Push tag v*"] --> OIDC["GitHub OIDC<br/>assume AWS role"] --> ECR["Build arm64 image<br/>push to ECR"] --> SSM["SSM Run Command"] --> Host["EC2: Parameter Store → env files<br/>pg_dump to S3<br/>docker compose up --wait"]
```

- The server has no inbound ports: public traffic comes through a Cloudflare Tunnel, and admin access is through SSM Session Manager.
- Secrets live in SSM Parameter Store and are written to `0600` env files at deploy time.
- Postgres is backed up daily and before every deploy (`pg_dump`, checked by reading it back, kept 30 days in S3).
- A failed health check stops the new container and fails the workflow.

## Tech stack

| Area | Tools |
| --- | --- |
| Mobile | Expo SDK 58, React Native 0.88, React 19, Expo Router, NativeWind, Reanimated, react-native-svg, expo-notifications, EAS |
| API | Node 22, Express 5, TypeScript, Drizzle ORM, pino, Resend, Expo Server SDK |
| Database | PostgreSQL 16, drizzle-kit migrations |
| Admin and site | React 19, Vite, Tailwind CSS, React Router, Recharts, Cloudflare Workers |
| Infrastructure | AWS EC2 (Graviton), ECR, Systems Manager, Parameter Store, S3, CloudWatch, IAM OIDC, Cloudflare Tunnel, Docker Compose |
| Quality | Vitest, real-Postgres integration tests, ESLint, strict TypeScript, GitHub Actions |
| Monorepo | npm workspaces, `@idlerpg/shared` package |

## Repository layout

| Path | What |
| --- | --- |
| `apps/mobile` | Expo app: routes in `src/app`, UI in `src/components`, state in `src/stores` |
| `apps/api` | REST API: feature modules in `src/modules`, schema and seed in `src/db`, jobs in `src/jobs`, migrations in `drizzle/` |
| `apps/admin` | Admin dashboard: economy, item market, players, global effects |
| `apps/site` | Public site: home, rules, support, privacy, terms, account deletion |
| `packages/shared` | Game data (`src/gameData`), formulas, API types and error codes |
| `deploy/ec2` | Production compose file, deploy, backup, restore and bootstrap scripts |
| `.github/workflows` | CI and tag-based API deploys |

## Running locally

You need Node 22 and Docker.

```bash
npm install
cp .env.example .env
echo "EXPO_PUBLIC_API_URL=http://localhost:3001/api" > apps/mobile/.env
npm run dev:api        # Postgres + API in Docker, API on http://localhost:3001
```

In a second terminal:

```bash
npm run db:migrate && npm run db:seed
npm run dev:mobile     # Expo dev server (press w for web)
npm run dev:admin      # admin dashboard on http://localhost:5173
```
Other useful scripts:

```bash
npm run test --workspaces --if-present            # unit tests
npm run test:integration -w apps/api              # integration tests (needs a *_test database)
npm run admin:set-role -- <email> admin           # make a user an admin
npm run prod:rehearsal                            # production image, two API instances
```

## Trade-offs and roadmap

| Today | Next |
| --- | --- |
| Postgres runs on the same instance as the API | Move to RDS (TLS and the CA bundle are already supported) |
| Rate limits are in memory, per instance | Move them to Postgres or Redis before running a second instance |
| AWS was set up by hand from a written runbook | Codify it with AWS CDK |
| Jobs run inside the API process | Split into a worker if they start competing with requests |
| Mobile app not yet in the stores | iOS and Android release through EAS |

More detail on each in [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md#trade-offs-and-roadmap).
