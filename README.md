# Kairos Performance

Personal operating system across **Economic**, **Physical**, and **Mental** pillars with progress tracking, habits, goals, reviews, analytics, and multi-platform subscriptions.

## Tech Stack

- **Frontend**: React 19, Vite 8, TypeScript (`strict`, `noUncheckedIndexedAccess`, `verbatimModuleSyntax`), Tailwind CSS v4 (`@theme` tokens in `src/index.css`), Recharts, Lucide React
- **Backend**: Node.js + Express (`server.ts`), Zod validation
- **Database**: PostgreSQL / Cloud SQL with Drizzle ORM (`src/db/schema.ts`) and versioned SQL migrations (`drizzle/`)
- **Authentication**: Firebase Authentication (`firebase` client SDK + `firebase-admin` server verification). Tenant isolation is enforced per-request via `requireAuth` and user-scoped Drizzle queries (`WHERE user_id = ...`); unapplied database RLS scripts were removed.
- **Billing & Monetization**: Stripe (`stripe`, `@stripe/react-stripe-js`), PayPal Subscriptions REST API, RevenueCat (`@revenuecat/purchases-capacitor`), AdSense / AdMob
- **AI Nutrition & Coaching**: Google GenAI (`@google/genai`) server-side endpoints
- **PWA & Native**: `vite-plugin-pwa` and Capacitor 8 (Android & iOS)

## Scripts

```bash
npm run dev        # Start Express + Vite middleware on port 3000
npm run build      # Production Vite build (dist/)
npm start          # Run production server (NODE_ENV=production tsx server.ts)
npm run typecheck  # TypeScript check (tsc --noEmit)
npm run lint       # Same as typecheck
npm test           # Run all unit/regression tests (node --test)
npm run cap:sync   # Build web bundle and sync Capacitor native targets
```

## Database & Migrations (Drizzle ORM)

Schema lives in `src/db/schema.ts` and Drizzle configuration in `src/db/drizzle.config.ts`. Monetary fields are persisted as exact integer centavos (`*_cents` `bigint` columns) and formatted only at presentation boundaries.

```bash
# Generate a new versioned SQL migration from src/db/schema.ts
npx drizzle-kit generate --config=src/db/drizzle.config.ts --name=<migration_name>

# Apply pending migrations against the configured PostgreSQL instance
npx drizzle-kit migrate --config=src/db/drizzle.config.ts
```

> **Note on Phase 3 upgrade**: Existing databases created before centavo integer columns should run `drizzle/legacy/0000_exact_money_cents.sql` once before marking the baseline migration applied.

## Environment Variables

Copy `.env.example` to `.env` and fill in your server and client variables:

- **Database**: `SQL_HOST`, `SQL_DB_NAME`, `SQL_USER`, `SQL_PASSWORD`, `SQL_ADMIN_USER`, `SQL_ADMIN_PASSWORD`
- **Core / AI**: `GEMINI_API_KEY`, `APP_URL`, `VITE_API_BASE_URL`, `ALLOWED_APP_HOSTS`
- **Payments**: `STRIPE_*`, `VITE_STRIPE_PUBLISHABLE_KEY`, `PAYPAL_*`, `REVENUECAT_*`, `VITE_REVENUECAT_*`
- **Affiliates & Moderation**: `ADMIN_EMAILS`, `AFFILIATE_CRON_SECRET`
- **Legal & Ads**: `VITE_LEGAL_*`, `VITE_ADSENSE_*`, `VITE_ADMOB_*`
