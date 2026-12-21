# IdleRPG — Release & Resume Checklist

Generated from a read-only review on 2026-12-15. Effort: **S** = hours, **M** = 1–3 days, **L** = a week or more.
Current release readiness: **4/10**. Clearing "Must fix" and adding push notifications should bring it to about 6.5/10, which is fine for a soft launch or closed beta.

---

## 1. Must fix before release

- [ ] **Send verification emails through a real provider.** No email is ever sent today, so new players get stuck on the verify-email screen. **M**
  - `apps/api/src/modules/auth/auth.service.ts:51`, `apps/mobile/src/providers/useAppGate.ts:14-17`
- [ ] **Remove the unconditional `console.log(emailCode)` from signup.** It leaks codes into production logs. **S**
  - `auth.service.ts:51`
- [ ] **Add a password reset flow** (routes and screens). The `reset_password` purpose exists in the schema, but there's no route. **M**
  - `apps/api/src/db/schema.ts:50`, `auth/auth.routes.ts`
- [ ] **Enforce email verification on the server**, or drop the gate in the app. Only the client checks it today. **S**
- [ ] **Set `app.set('trust proxy', …)`.** Behind a proxy every player shares one IP, so the 10-logins-per-hour and 600-requests-per-minute limits apply to everyone at once. **S**
  - `apps/api/src/index.ts`, `middleware/rateLimits.ts:7`, `constants.ts:27-31`
- [ ] **Move rate limits from in-memory maps to Redis or Postgres.** The current limits reset on restart and don't work across multiple instances. **M**
  - `middleware/rateLimit.ts:13`
- [ ] **Change `lottery.winnerId` to `ON DELETE SET NULL` (migration).** Today, deleting a past winner's account fails with a 500. **S**
  - `schema.ts:547`, `drizzle/0037_tiresome_phantom_reporter.sql:19`
- [ ] **Production deployment:**
  - [ ] Production Dockerfile (build with tsup, run `node dist`); only `Dockerfile.dev` exists today. **S**
  - [ ] Hosted API, managed Postgres, run migrations on deploy. **M**
  - [ ] `eas.json` plus `ios.bundleIdentifier` and `android.package` in `apps/mobile/app.json`. **S**
- [ ] **Stop the claim retry loop and error toast spam.** Failed claims retry every second; add backoff. **S**
  - `apps/mobile/src/components/game/ActiveTaskBanner.tsx:33-39`
- [ ] **Clamp `craftCount`.** It's validated as `int(1, Infinity)` but goes into an `integer` column, so large values cause a 500. **S**
  - `task/task.schemas.ts:12`, `schema.ts:367`
- [ ] **Add privacy policy and terms links** (needed for the stores, since you collect email). **S**

## 2. Should have at launch

- [ ] Push notifications for task expiry, filled or expired orders, and lottery results (`expo-notifications`). **M**
- [ ] In-app notifications when market orders fill or expire. **S**
- [ ] Remember the last-used rotation per gathering spot or recipe. **S**
  - `components/game/gathering/GatherModal.tsx`
- [ ] Ask for confirmation before a new task replaces the running one. **S**
  - `task.service.ts:23,37`
- [ ] A way to grow inventory space (it's fixed at 100), which also works as a gold sink. **S–M**
  - `constants.ts:41`
- [ ] Unique, filtered usernames. **S**
  - `schema.ts:11`
- [ ] A retry wrapper for transactions that fail with a deadlock or serialisation error. **S**
- [ ] Add a `LIMIT` to `lockMatchingListings`. **S**
  - `market/market.repository.ts:103-117`
- [ ] Mark cancelled listings as `cancelled` instead of deleting them. **S**
  - `market.service.ts:122`
- [ ] Unique constraint or lock on lottery creation, and create the next lottery right after a draw. **S**
  - `lottery.service.ts:11-14`, `lottery.job.ts`
- [ ] Make the per-player ticket limit the same in both places (1000 vs 5000). **S**
  - `constants.ts:74`, `schema.ts:546`
- [ ] Structured logging (pino, request IDs) and error tracking (Sentry). **S–M**
- [ ] `users.status` column for bans and suspensions. **S**
- [ ] Let players log out without a connection (clear the token even if the request fails). **S**
  - `providers/AuthProvider.tsx:93-97`
- [ ] Settings: change password, change email, notification preferences. **M**
- [ ] Explain Progress, Quality, Yield and GP the first time a player opens the rotation builder. **S**

## 3. Post-launch

- [ ] Quest lines for logging, foraging, hunting and the crafting skills (quests 7–15 are mostly about mining). **M**
- [ ] Daily and weekly goals or achievements. **M**
- [ ] Mid-game content and pacing for levels 25–70 (events, tier-3/4 goals). **L**
- [ ] Social features: profiles, friends, chat, guilds. **L**
- [ ] Cut claim chattiness: return refreshed state with the claim instead of 5 extra requests. **M**
  - `stores/task.ts:55`
- [ ] Market fraud detection (see section 4). **M–L**

---

## 4. Market fraud detection (planned)

### Data foundation
- [ ] Append-only `economy_ledger` table (user, kind, gold change, item change, reference id, timestamp), written in the same transactions as every balance change: trades, fees, vendor sales, quest rewards, lottery, gathering, crafting. **M**
- [ ] `session_context` table: hashed IP, IP prefix, user agent, app install ID, saved at signup and login. `deviceInfo` is always `""` today. **S**
  - `auth/auth.repository.ts:37`
- [ ] Keep trade history when an account is deleted (soft-delete or keep the ids; today `ON DELETE SET NULL` wipes the link). **S**
  - `schema.ts:456-458`
- [ ] `flags` table (rule id, score, evidence JSON, status) and `cases` table. **S**

### Alt accounts and real-money trading
- [ ] Per-trade check inside the fill transaction: robust z-score (median and MAD) of price against the rolling 7-day volume-weighted average for the item and rarity; flag large, lopsided trades. **M**
- [ ] Hourly batch job over the counterparty graph:
  - [ ] Net gold flowing one way between a pair of accounts, compared with fair value
  - [ ] One buyer taking most of an account's sales
  - [ ] Young accounts receiving a lot of value
  - [ ] Groups of accounts linked by shared device or IP (connected components)
  - **M**

### Exploit abuse
- [ ] Reconciliation job: inventory gold + escrowed buy-order gold must equal the ledger total; the same per item (inventory + escrowed + equipped). **M**
- [ ] Per-player binomial test of rare drops and yield against the known odds (`rarityOdds.ts`, `mainAmountPerCycle`). **M**

### Handling
- [ ] Score accounts and route by score: low → log only, medium → review queue, high → trade hold (delay settlement). No automatic bans. **S–M**
- [ ] Every flag stores the rule and the numbers that triggered it, so it can be explained. **S**

### Making it resume-grade
- [ ] Simulator: normal players, plus injected alt rings, price-dumping trades and a fake duplication bug. **M**
- [ ] Measure precision and recall per rule, time to detection, and per-trade overhead at p95. **S**
- [ ] Unit tests for every detector, and integration tests for reconciliation against real Postgres. **M**

---

## 5. Resume upgrades (ranked by impact vs effort)

- [ ] Integration tests against real Postgres, including concurrency tests (N parallel fills, assert no gold is created or lost). **M**
- [ ] GitHub Actions CI: typecheck, lint, tests. **S**
- [ ] Deploy and put a live demo link in the README. **M**
- [ ] Structured logging, error tracking and job metrics. **S**
- [ ] Idempotency keys on market and task writes, plus the deadlock retry wrapper. **S**
- [ ] Push notifications. **M**
- [ ] Short architecture decision records: advisory locks vs row locks, `useSyncExternalStore` stores, rate-limit storage. **S**
- [ ] Code tidy-up:
  - [ ] Fix typos (`requirments`, `prevUnlcokedQuests`)
  - [ ] Replace the deep import `@idlerpg/shared/src/...` in `lottery.service.ts:2`
  - [ ] Consistent formatting and `===`
  - [ ] Use conventional commit messages
  - **S**

### Resume bullets: current state
- Built a full-stack idle RPG: React Native/Expo client, Express 5 API, PostgreSQL with Drizzle. It's a TypeScript monorepo (~14k lines) where one shared package of game data, formulas and API types drives the client, the server and the database seed.
- Designed a player-driven order-book market with escrow, best-price-first matching, partial fills and automatic expiry. It uses row-level locking (`FOR UPDATE SKIP LOCKED`) and atomic conditional updates so balances stay consistent under concurrent trades.
- Implemented server-side offline progress calculated from timestamps (up to 48h), plus background jobs for task expiry, listing settlement, weighted lottery draws and notification cleanup, with graceful shutdown.
- Built session auth with hashed tokens, HMAC email codes compared in constant time, protection against discovering accounts through login timing, and per-IP and per-user rate limits. Shipped 40 schema migrations, including data migrations with automatic player refunds.

### Resume bullets: after fraud detection and upgrades (fill in real numbers)
- Built a hybrid fraud-detection pipeline for the in-game market: per-trade price-deviation checks plus hourly graph analysis of counterparties and shared devices. On a simulated dataset with injected alt-account rings it reached [X]% precision and [Y]% recall, with [Z] ms p95 overhead per trade.
- Added an append-only economy ledger and a reconciliation job that checks gold and item totals, catching duplication bugs within one run. A binomial test flags players whose rare drops exceed the known odds.
- Wrote [N] integration tests against real Postgres in CI, including concurrency tests proving that no gold or items are created or lost under [K] parallel trades.
- Deployed to production with structured logging, error tracking and push notifications; [N] beta players.
