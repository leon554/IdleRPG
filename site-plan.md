# Plan: `apps/site` (idlesmith.app)

A small static website on Cloudflare Pages with a minimal landing page, the game rules, and the pages the App Store and Google Play need. It uses the same dark look as the app.

---

## Decisions so far

| Topic | Decision |
| --- | --- |
| Landing page | Minimal: logo, one-line pitch, store badges, links |
| Real-money trading | Not allowed (no selling gold, items or accounts, no account sharing) |
| Accounts | One per person |
| Cheating | No bots, scripts, modified clients or direct API use. Bugs must be reported, not used |
| Money | Free, no purchases, no ads, no analytics |
| Minimum age | 13+ (under 18 needs a parent's or guardian's OK) |
| Based in | Australia (Privacy Act 1988 and Australian Privacy Principles; Australian Consumer Law) |
| Operator | Your own name |

## Still needed from you

1. **Your full name** as it should appear on the policies.
2. **Your state or territory**, for the "governing law" clause (for example New South Wales or Victoria).
3. **Your AWS region.** Sydney (`ap-southeast-2`) keeps player data in Australia and makes the privacy policy simpler.
4. **The effective date** for the policies (usually the day you publish them).

---

## 1. Tech setup

The same stack as `apps/admin`, so both web apps share versions and tooling:

- **React 19 + Vite 8 + TypeScript**, built to static files in `dist/`.
- **React Router 8** for the pages. Cloudflare Pages serves `index.html` for any path when the site has no `404.html`, so links like `/privacy` work when opened directly.
- **Tailwind 3**, the same version the app uses, with the colours **imported straight from `apps/mobile/src/theme/colors.js`**. The site and the app then always share one palette.
- **JetBrains Mono**, self-hosted through `@fontsource/jetbrains-mono`, the same font family as the app.
- **Pixel art from the app**: `apps/mobile/assets/icon.png`, plus a few item sprites copied into `apps/site/public`, shown with `image-rendering: pixelated` so they stay crisp.
- **Page titles and descriptions** set per page (React 19 supports `<title>` and `<meta>` inside components), so shared links and search results show the right page.
- The same `dev`, `build` (`tsc --noEmit && vite build`), `typecheck` and `lint` (ESLint like admin) scripts, so the existing CI picks it up automatically.

```
apps/site/
├── index.html
├── vite.config.ts
├── tailwind.config.js         imports ../mobile/src/theme/colors.js
├── postcss.config.js
├── tsconfig.json
├── eslint.config.js
├── public/                    favicon, icon, sprites, _headers
└── src/
    ├── main.tsx               router setup
    ├── index.css              Tailwind, font, pixelated images
    ├── components/            Layout (header + footer), LegalPage, Card, Button, StoreBadges
    └── pages/
        ├── Home.tsx
        ├── Rules.tsx
        ├── Terms.tsx
        ├── Privacy.tsx
        ├── Support.tsx
        ├── DeleteAccount.tsx
        └── NotFound.tsx
```

## 2. Style (matching the app)

| App | Site |
| --- | --- |
| `background #121315` | Page background |
| `surface #1B1D20` + `border #393C41`, `rounded-md` | Content cards, like the app's `Card` and `AuthCard` |
| `primary #94ABD3` on `onPrimary #12151A` | Buttons and links |
| `textPrimary / textSecondary / textMuted` | Headings / body text / small print |
| `success / warning / danger` | Callouts ("Allowed", "Not allowed", "Bannable") |
| JetBrains Mono | Headings and labels |

- Single column, about 720 px wide, readable on phones first. The legal pages are reached from the app, so most visitors arrive on a phone.
- Header: the app icon and "Idlesmith". Footer: Rules · Terms · Privacy · Support · Delete account · © year.
- A dark theme only, like the app.

## 3. Pages

### `/` Landing (minimal)
- Pixel-art icon, "Idlesmith", and one line: *"Gather, craft and trade in a pixel-art idle RPG that keeps working while you're away."*
- App Store and Google Play badges. They say "Coming soon" until the store links exist; switching to real links is a one-line change.
- Links to the rules and support.

### `/rules` Game rules (also linked from the app)
1. **One account per person.** No alt accounts, and no playing on someone else's account.
2. **No real-money trading.** Don't buy or sell gold, items or accounts for real money or anything outside the game, and don't share or give away accounts.
3. **No bots or cheating tools.** No scripts, macros, modified apps, or calling the game's servers directly.
4. **Report bugs, don't use them.** If you find a bug (for example duplicating items or gold), email support. Gains from bugs can be removed.
5. **Fair market play.** No moving gold or items between accounts you control, and no trades arranged to get around the rules.
6. **Be decent.** No offensive, hateful or impersonating usernames or profile content.
7. **What happens if you break the rules:** a warning, a temporary ban, or a permanent ban, depending on how serious it is. Gold or items gained by breaking the rules can be removed. This matches the existing `bannedAt` / `bannedUntil` / `banReason` fields.
8. **Appeals:** email support@idlesmith.app.

### `/terms` Terms of service
- Who runs the game (your name, Australia) and how to contact you.
- **Who can play:** 13 or older; under 18 needs a parent's or guardian's permission.
- **Your account:** you keep your login safe and are responsible for what happens on it.
- **The game rules** (`/rules`) are part of these terms.
- **Virtual items:** gold and items have no real-world value, aren't your property (you get a licence to use them in the game), and can't be exchanged for money.
- **No purchases:** the game is currently free with no purchases or ads.
- **Changes to the game:** balance changes, items being changed or removed, and resets in exceptional cases (for example after an exploit).
- **Availability:** the game is provided "as is" and may be down or end. Players get reasonable notice if the game shuts down.
- **Australian Consumer Law:** nothing in the terms removes your rights under it.
- **Ending your account:** you can delete it at any time; it can be suspended or closed for breaking the rules.
- **Liability:** limited as far as the law allows.
- **Governing law:** the state or territory you name.
- **Changes to these terms:** and how players are told about them.

### `/privacy` Privacy policy (Australian Privacy Principles)
Written from what the code actually stores:

| What | Why |
| --- | --- |
| Email address | Login, verification and password reset codes, support |
| Username and profile (avatar string) | Shown in game and on the leaderboard |
| Password | Stored only as a bcrypt hash, never readable |
| Gameplay data: skills, XP, inventory, gold, equipment, tasks, quests, market orders and trades, lottery entries | Running the game |
| Session tokens (stored as hashes) and push notification tokens | Keeping you logged in; sending game notifications |
| IP address and request logs | Security, rate limiting and preventing abuse |

- **Who processes it:** Amazon Web Services (hosting and database, in the region you choose), Resend (sending emails, US), Expo (delivering push notifications, US) and Cloudflare (website and DNS). Overseas disclosure is stated as APP 8 requires.
- **What doesn't happen:** no ads, no tracking or analytics, and no selling or sharing data for marketing.
- **How long data is kept:** until you delete your account. Logs are kept for a limited time.
- **After deletion:** market trade records stay for economy history, but no longer link to you (the code already sets `sellerId`/`buyerId` to NULL).
- **Your rights:** access and correction, how to complain, and escalation to the OAIC.
- **Children:** under-13s aren't allowed; any data found from an under-13 player is deleted.
- **Contact:** support@idlesmith.app.

### `/support`
- Email: support@idlesmith.app (with a "Report a bug" and "Report a player" line).
- A short FAQ: I didn't get my code (check spam, wait 60 seconds, resend), I forgot my password, how to delete my account, where to read the rules.

### `/delete-account` (required by Google Play)
- **In the app:** Settings → Delete account → enter your password. Deletion is immediate.
- **Without the app:** email support@idlesmith.app from your account's email address.
- **What's deleted:** your account, inventory, gold, equipment, progress, quests, notifications and push tokens.
- **What's kept:** anonymous trade history, no longer linked to you.

## 4. Deploy (Cloudflare Workers, static assets)

1. Cloudflare → Workers & Pages → Create → Import a repository → `leon554/IdleRPG`.
2. Project name: `idlesmith` (must match `name` in `apps/site/wrangler.jsonc`).
3. Build command: `npm run build -w apps/site`. Deploy command: `npx wrangler deploy --config apps/site/wrangler.jsonc`. Preview command: `npx wrangler versions upload --config apps/site/wrangler.jsonc`. Root directory empty. Build variable `NODE_VERSION=22`.
4. `wrangler.jsonc` serves `apps/site/dist` and answers unknown paths with `index.html`, so links like `/privacy` work when opened directly.
5. Custom domains: `idlesmith.app` and `www.idlesmith.app`, with a Cloudflare redirect rule sending `www` to the main domain.
6. Every push to `main` deploys automatically. Email isn't affected: Email Routing and Resend use MX/TXT records.
7. `public/_headers`: security headers (HSTS, no framing, a strict content security policy).

## 5. After the site is live

- **App:** add a "By signing up you agree to the Terms and Privacy Policy" line on sign-up, and Rules / Terms / Privacy / Support links in settings, opened with `expo-web-browser`.
- **App Store Connect:** privacy policy URL `https://idlesmith.app/privacy`, support URL `https://idlesmith.app/support`.
- **Google Play:** privacy policy URL, plus the account deletion URL `https://idlesmith.app/delete-account`.

## 6. Build order

1. Scaffold `apps/site` (React, Vite, Tailwind with the shared colours, font, router, layout, footer).
2. Landing page and the 404 page.
3. Rules, terms, privacy, support and delete-account pages.
4. Typecheck, lint and build; add the site to CI.
5. You connect Cloudflare Pages and the domain.
6. Add the links in the app.

> These policies are written from how the code actually works, but they aren't legal advice. If the game grows or starts making money, have an Australian lawyer review them.
