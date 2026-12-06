# IdleRPG

A pixel-art idle RPG for iOS, Android and the web. Gather resources, craft gear and trade with other players. Your tasks keep running while you're away.

## The game

**Core loop.** Start a task, leave, and come back to claim what it produced. There are nine skills: four gathering skills (Mining, Logging, Foraging, Hunting) and five crafting skills (Smithing, Woodworking, Tooling, Tailoring, Leatherworking). Raw materials are turned into bars, planks, cloth and leather, and those become tools and armour. Content is spread over five material tiers, from Iron and Pine up to Magmite and Redwood. Tasks keep running for up to 48 hours offline.

**Rarity and gear.** Every gathered or crafted item rolls one of six rarities, from Common to Mythical. Each task runs a *rotation* of actions (Basic Strike, Careful Strike, Bountiful Hit) that turns your stats into results:
- *Progress* decides whether a task succeeds.
- *Quality* improves rarity odds.
- *Yield* increases how much you get.

Gear fills eight slots per skill: two tool hands, five armour pieces and jewellery. Stats are balanced by tier, and each rarity step up cuts the number of actions needed to max out a task.

**Economy.** A player market with buy and sell orders, order books, 48-hour listings, a 10% listing tax and price-history charts. Unwanted items can also be sold to a vendor.

**Progression and social.** Each skill levels up to 99. A leaderboard ranks the top 100 players by total XP. A Getting Started quest teaches the full gather → smelt → craft → equip chain and pays a gold reward. In-game notifications report things like expired tasks.

## Architecture

```mermaid
flowchart LR
    subgraph Mobile["apps/mobile · Expo"]
        Screens["Screens<br/>Expo Router"] --> Stores["Stores"]
    end

    subgraph API["apps/api · Express in Docker"]
        Routes["Routes and controllers"] --> Services["Services<br/>game rules"] --> Repos["Repositories<br/>Drizzle ORM"]
        Jobs["Background jobs"] --> Services
    end

    Shared["packages/shared<br/>game data, types, formulas"]
    DB[("PostgreSQL 16")]

    Stores -- "REST + session token" --> Routes
    Repos --> DB
    Shared -. "seeded into" .-> DB
    Shared -. "imported by" .-> Mobile
    Shared -. "imported by" .-> API
```

- **Game data is code.** Every item, recipe, rarity, gathering spot and quest is defined in TypeScript in `packages/shared`. Most of it is generated from a single tier table, then seeded into Postgres. The app and the API import the same definitions, so ids are type-checked on both sides and balance formulas are written once.
- **The server decides every outcome.** Rarity rolls, yields, XP, inventory changes and market trades all happen in database transactions on the API. The app only displays the results.
- **Idle time is calculated, not simulated.** A task stores when it was last claimed. Claiming works out how many cycles fit into the time since then, capped at 48 hours. Background jobs expire overdue tasks, settle expired market listings and clean up notifications.
- **The API is split into feature modules** (tasks, inventory, equipment, market, quests and more). Each module has the same layers: routes → controllers (input validation) → services (rules and transactions) → repositories (queries).
- **App:** Expo Router with protected route groups for onboarding, sign-in and the game. Small stores built on `useSyncExternalStore` hold the game state, and styling uses NativeWind.
- **Auth:** email and password, with bcrypt hashing, email verification codes, random session tokens that are stored only as hashes, and per-IP rate limiting.

## Tech stack

| Area | Tools |
| --- | --- |
| Mobile and web | Expo SDK 58, React Native, Expo Router, NativeWind, Reanimated, react-native-svg |
| API | Node, Express 5, TypeScript, Drizzle ORM |
| Database | PostgreSQL 16 |
| Shared | `@idlerpg/shared`: game data, API types and formulas |
| Tooling | npm workspaces monorepo, Docker Compose, drizzle-kit migrations |

## Repository layout

| Path | What |
| --- | --- |
| `apps/mobile` | The Expo app: screens in `src/app`, UI in `src/components`, state in `src/stores` |
| `apps/api` | The REST API: feature modules in `src/modules`, schema and seed in `src/db`, migrations in `drizzle/` |
| `packages/shared` | Game data (`src/gameData`), error codes and API types shared by both apps |
