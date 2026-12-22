<p align="center">
  <img src="docs/assets/banner.jpg" alt="Kairos Performance — Money, body, and focus. One calm system." width="100%" />
</p>

<p align="center">
  <a href="#what-is-kairos-performance"><img alt="React 19" src="https://img.shields.io/badge/React-19-149ECA?logo=react&logoColor=white" /></a>
  <a href="#tech-stack"><img alt="TypeScript strict" src="https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white" /></a>
  <a href="#tech-stack"><img alt="Vite 8" src="https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white" /></a>
  <a href="#tech-stack"><img alt="Tailwind CSS 4" src="https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white" /></a>
  <a href="#tech-stack"><img alt="Express 4" src="https://img.shields.io/badge/Express-4-000000?logo=express&logoColor=white" /></a>
  <a href="#tech-stack"><img alt="PostgreSQL + Drizzle ORM" src="https://img.shields.io/badge/PostgreSQL-Drizzle_ORM-4169E1?logo=postgresql&logoColor=white" /></a>
  <a href="#tech-stack"><img alt="Firebase Auth" src="https://img.shields.io/badge/Auth-Firebase-FFCA28?logo=firebase&logoColor=black" /></a>
  <a href="#tech-stack"><img alt="Google Gemini" src="https://img.shields.io/badge/AI-Gemini-8E75B2?logo=googlegemini&logoColor=white" /></a>
  <a href="#mobile--pwa"><img alt="PWA + Capacitor 8" src="https://img.shields.io/badge/PWA_%2B_Capacitor-8-0D7A5F?logo=capacitor&logoColor=white" /></a>
  <a href="#tech-stack"><img alt="6 languages: EN, ES, PT, FR, DE, IT" src="https://img.shields.io/badge/Languages-6-2CC295?logo=googletranslate&logoColor=white" /></a>
</p>

<p align="center">
  <strong>Money, body, and focus. One calm system.</strong><br />
  A personal operating system across <b>Economic</b>, <b>Physical</b>, and <b>Mental</b> pillars —<br />
  track net worth, training, nutrition, deep focus, and daily habits side by side.
</p>

---

## Table of contents

- [What is Kairos Performance?](#what-is-kairos-performance)
- [Screenshots](#screenshots)
- [The three pillars](#the-three-pillars)
- [Mobile & PWA](#mobile--pwa)
- [Architecture](#architecture)
- [Tech stack](#tech-stack)
- [Getting started](#getting-started)
- [Scripts](#scripts)
- [Environment variables](#environment-variables)
- [Database & migrations](#database--migrations)
- [Testing & quality](#testing--quality)
- [Security & privacy](#security--privacy)
- [Plans](#plans)
- [Documentation](#documentation)
- [Disclaimer](#disclaimer)

---

## ✨ What is Kairos Performance?

Kairos Performance brings the numbers that shape your week into a single, quiet workspace:

- **Dashboard & weekly briefing** — one connected view of your pillars, streaks, quick analytics, and cross-pillar insights.
- **Goals, habits & reviews** — milestones, daily habits, streaks, weekly reviews, and a monthly summary report.
- **Gamification** — XP, levels, daily quests, achievements, a shop, and Kairo the mascot to keep momentum going.
- **AI coaching (optional)** — server-side Google Gemini powers meal scanning, smart check-ins, and weekly briefings; features degrade gracefully when no API key is configured.
- **Works everywhere** — responsive web app, installable PWA with offline caching, and native iOS/Android shells via Capacitor.
- **Made for daily use** — light/dark themes, three nature palettes, biometric app lock (WebAuthn), local reminders, and 6 interface languages.

## 📸 Screenshots

| Landing page — light | Landing page — dark |
| :---: | :---: |
| ![Landing page in light theme](docs/assets/landing-light.png) | ![Landing page in dark theme](docs/assets/landing-dark.png) |

| Pillars & compound simulator | Mobile |
| :---: | :---: |
| ![Pillars overview and compound growth simulator](docs/assets/landing-pillars.png) | <img src="docs/assets/landing-mobile.png" alt="Kairos Performance on a mobile viewport" width="260" /> |

## 🧭 The three pillars

| Pillar | What it tracks |
| --- | --- |
| **01 · Economic** | Net worth ledger, monthly budgets, savings goals, portfolio holdings, debts & payoff planner, recurring cashflow, CSV/receipt import, and a compound-growth simulator with inflation-adjusted projections. |
| **02 · Physical** | Workout programs and routines, active sessions with rest timer, progressive overload, workout analytics and rankings, nutrition diary with macros/calories, barcode scanner, international foods and recipes, AI meal scan, and body measurements. |
| **03 · Mental** | Deep work and study logs, focus timer with ambient soundscapes, daily journal with prompts, reading tracker, sleep insights, daily affirmations, and daily habits. |

**Across all pillars:** unified dashboard with customizable widgets, cross-pillar insights, goals and milestones, weekly and monthly reviews, analytics, friends leaderboard, shareable progress cards, and full account export/import.

## 📱 Mobile & PWA

- **PWA:** installable from the browser on Android and iOS in standalone mode, with offline caching via `vite-plugin-pwa`.
- **Native shells:** Capacitor 8 configuration for Android and iOS (local notifications, haptics, native billing bridge, biometric lock).
- **Publishing:** see [`docs/MOBILE_PUBLISHING.md`](docs/MOBILE_PUBLISHING.md) for the step-by-step Google Play and App Store guide.

## 🏗 Architecture

```mermaid
flowchart LR
    subgraph Client["Client — one React codebase"]
        Web["Web app<br/>React 19 + Vite 8"]
        PWA["Installable PWA<br/>offline cache"]
        Native["iOS / Android<br/>Capacitor 8"]
    end

    API["Express API · server.ts<br/>Zod validation · rate limits"]
    Auth["Firebase Auth<br/>server-side ID token verification"]
    DB[("PostgreSQL / Cloud SQL<br/>Drizzle ORM")]
    AI["Google Gemini<br/>meal scan · check-ins · briefings"]
    Pay["Paddle · Stripe · PayPal<br/>RevenueCat"]

    Web --> API
    PWA --> API
    Native --> API
    API --> Auth
    API --> DB
    API --> AI
    API --> Pay
```

The Express server serves the built SPA and exposes a broad `/api/*` surface for workspace data, billing webhooks, AI proxies, social features, and admin diagnostics. Every tenant-scoped query is filtered by the authenticated user id.

## 🛠 Tech stack

| Layer | Choice |
| --- | --- |
| **UI** | React 19, TypeScript (`strict`, `noUncheckedIndexedAccess`, `verbatimModuleSyntax`), Tailwind CSS v4 (`@theme` tokens), Motion, Recharts, Lucide React |
| **Build** | Vite 8, `vite-plugin-pwa` |
| **Backend** | Node.js + Express 4 (`server.ts`), Zod validation |
| **Database** | PostgreSQL / Cloud SQL with Drizzle ORM (`src/db/schema.ts`) and versioned SQL migrations (`drizzle/`) |
| **Auth** | Firebase Authentication (`firebase` client SDK + `firebase-admin` server verification), WebAuthn / biometric lock |
| **AI** | Google GenAI (`@google/genai`) — server-side endpoints only |
| **Billing** | Paddle (cards, Apple Pay, Google Pay, global taxes), Stripe, PayPal Subscriptions REST, RevenueCat for mobile; optional AdSense / AdMob |
| **Mobile** | Capacitor 8 (Android & iOS), PWA |
| **i18n** | 6 languages: English, Español, Português, Français, Deutsch, Italiano |
| **Tests** | Node.js built-in test runner (`node --test`) |

## 🚀 Getting started

### Prerequisites

- **Node.js 20+** (24 recommended) and npm or Bun
- **PostgreSQL** (local instance or Cloud SQL)
- A **Firebase project** for Authentication (web config lives in `firebase-applet-config.json`)
- Optional: `GEMINI_API_KEY` for AI features, and billing provider keys if you need checkout flows

### Setup

```bash
git clone https://github.com/gaelopr/kairos-performance.git
cd kairos-performance

# Install dependencies (bun.lock is committed; npm works with --legacy-peer-deps)
bun install
# or: npm install --legacy-peer-deps

cp .env.example .env   # fill in database, Firebase/server, AI and billing values
npm run dev            # Express + Vite middleware on http://localhost:3000
```

### Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the Express server with Vite middleware on port `3000` |
| `npm run build` | Production Vite build into `dist/` |
| `npm start` | Run the production server (`NODE_ENV=production tsx server.ts`) |
| `npm run preview` | Preview the built frontend |
| `npm run typecheck` / `npm run lint` | TypeScript check (`tsc --noEmit`) |
| `npm test` | Run the unit and regression test suite (`node --test`) |
| `npm run cap:sync` | Build the web bundle and sync Capacitor native targets |
| `npm run cap:android` / `npm run cap:ios` | Add native Android / iOS projects |
| `npm run clean` | Remove build artifacts (`dist/`, `server.js`) |

## 🔐 Environment variables

Copy [`.env.example`](.env.example) to `.env`. Groups:

| Group | Variables |
| --- | --- |
| **Database** | `SQL_HOST`, `SQL_DB_NAME`, `SQL_USER`, `SQL_PASSWORD`, `SQL_ADMIN_USER`, `SQL_ADMIN_PASSWORD` |
| **Core / AI** | `GEMINI_API_KEY`, `APP_URL`, `VITE_API_BASE_URL`, `ALLOWED_APP_HOSTS` |
| **Paddle** | `PADDLE_API_KEY`, `PADDLE_WEBHOOK_SECRET`, `VITE_PADDLE_CLIENT_TOKEN`, `PADDLE_ENVIRONMENT` |
| **PayPal** | `PAYPAL_CLIENT_ID`, `PAYPAL_CLIENT_SECRET`, `PAYPAL_WEBHOOK_ID`, `PAYPAL_MODE` |
| **Stripe / RevenueCat** | `STRIPE_*`, `VITE_STRIPE_PUBLISHABLE_KEY`, `REVENUECAT_*`, `VITE_REVENUECAT_*` |
| **Affiliates, ads & legal** | `ADMIN_EMAILS`, `AFFILIATE_CRON_SECRET`, `VITE_LEGAL_*`, `VITE_ADSENSE_*`, `VITE_ADMOB_*` |

Never commit real keys — `.env*` is git-ignored and only `.env.example` is tracked.

## 🗄 Database & migrations

Schema lives in `src/db/schema.ts`; Drizzle configuration in `src/db/drizzle.config.ts`. Monetary values are stored as exact integer centavos (`*_cents` `bigint` columns) and formatted only at presentation boundaries.

```bash
# Generate a versioned SQL migration from the schema
npx drizzle-kit generate --config=src/db/drizzle.config.ts --name=<migration_name>

# Apply pending migrations to the configured PostgreSQL instance
npx drizzle-kit migrate --config=src/db/drizzle.config.ts
```

> **Upgrading an existing database?** Databases created before the centavo integer columns should run `drizzle/legacy/0000_exact_money_cents.sql` once before marking the baseline migration as applied.

## ✅ Testing & quality

- **Unit & regression tests:** `npm test` runs the `node --test` suite covering calculations, billing and webhook idempotency, validation schemas, nutrition metrics, security helpers, retention, workout timers, and more.
- **Static checks:** `npm run typecheck` and `npm run lint` run `tsc --noEmit` with strict compiler flags.
- **Edge cases:** money rounding, timezone handling, and CSV export behavior are covered by dedicated test files under `src/lib/**/__tests__/`.

## 🛡 Security & privacy

The full write-up lives in [`docs/SECURITY_REVIEW.md`](docs/SECURITY_REVIEW.md). Highlights:

- **Server-side auth:** Firebase ID tokens are verified with `firebase-admin`; workspace queries are scoped to the authenticated user id.
- **Strict input validation:** Zod schemas bound every core mutation; ids, dates, numbers, and array sizes are validated server-side.
- **Abuse controls:** per-user/IP sliding-window rate limits on AI, billing, barcode, and reward endpoints, plus serialized reward claims.
- **Payments:** webhook signature verification for Paddle, Stripe, PayPal, and RevenueCat; server-verified entitlements (no client-side Pro upgrade path); idempotent webhook handling.
- **Privacy-minded client:** WebAuthn biometric lock, account export/import, no `dangerouslySetInnerHTML`, safe external URL handling, and AI keys kept server-side.
- **Known follow-ups:** the security review lists dependency upgrades recommended for a scheduled maintenance pass.

## 💳 Plans

| Plan | Price | Notes |
| --- | --- | --- |
| **Free** | $0 | Daily tracking with limits on active goals, custom habits/foods/recipes, and AI photo scans |
| **Pro Monthly** | $15 / month | Unlimited goals, custom entries and AI meal scans, plus the multi-pillar AI check-in coach |
| **Pro Annual** | $79.99 / year | 7-day trial; about $6.67/month (save 56%) |

Plan definitions live in [`src/lib/billing/plans.ts`](src/lib/billing/plans.ts). Web checkout runs through Paddle (with Stripe and PayPal also integrated); mobile subscriptions are verified through RevenueCat.

## 📚 Documentation

- [`docs/SECURITY_REVIEW.md`](docs/SECURITY_REVIEW.md) — security review, resolved findings, safeguards, and verification notes
- [`docs/MOBILE_PUBLISHING.md`](docs/MOBILE_PUBLISHING.md) — publishing guide for Google Play and the App Store (Spanish)
- [`metadata.json`](metadata.json) — app metadata for the hosting platform

## ⚖️ Disclaimer

Kairos Performance is a personal tracking and productivity tool. It does not provide medical, nutritional, or financial advice; always consult a qualified professional for health or financial decisions. AI-generated suggestions are informational and should be reviewed before acting on them.

---

<p align="center"><sub>Built with care by <strong>Kairos Studio</strong> · Economic · Physical · Mental</sub></p>
