# Security Review & Hardening Summary

This report summarizes the security review and hardening performed across the Kairos Performance application stack, API routes, billing & affiliate flows, client components, and project dependencies.

## Reviewed Files

| Area | Files Reviewed & Hardened |
| :--- | :--- |
| **Backend Server & Middleware** | `server.ts`, `src/middleware/auth.ts`, `src/lib/firebase-admin.ts`, `src/lib/security/http.ts` |
| **Validation & Schemas** | `src/lib/validation/schemas.ts`, `src/db/schema.ts`, `src/db/index.ts`, `src/db/users.ts` |
| **Billing & Affiliates** | `src/services/billing.ts`, `src/services/affiliates.ts`, `src/lib/billing/affiliates.ts`, `src/lib/billing/plans.ts` |
| **AI & External Proxies** | `src/services/nutrition-ai.ts`, `src/services/smart-assistant.ts`, `src/services/barcode-lookup.ts` |
| **Frontend Clients & UI** | `src/contexts/BillingContext.tsx`, `src/components/billing/PaywallModal.tsx`, `src/components/settings/AffiliateProgram.tsx`, `src/pages/SettingsPage.tsx`, `src/components/ads/AdBannerSlot.tsx`, `src/components/physical/WorkoutRankingView.tsx` |
| **Build & Environment Config** | `package.json`, `bun.lock`, `vite.config.ts`, `.env.example` |

## Issues Resolved

| Severity | Finding | Resolution Applied | Location |
| :--- | :--- | :--- | :--- |
| **Critical** | Client-side Pro plan bypass in mobile subscription sync when `REVENUECAT_SECRET_API_KEY` was unset. | Removed fallback that trusted client-supplied `isProActive: true` to upgrade `planTier` to `'pro'`. Server now preserves existing server-verified subscriptions or rejects unverified upgrades with HTTP `503` (`REVENUECAT_NOT_CONFIGURED`). | `src/services/billing.ts` (lines 1250–1278) |
| **High** | Payment and onboarding redirect origins built from untrusted `Host` / `X-Forwarded-Host` headers across Stripe, PayPal, and Stripe Connect routes. | Added `resolveSafeAppOrigin` validating `APP_URL` (ignoring the `MY_APP_URL` placeholder) and restricting fallback host headers to loopback, Cloud Run, AI Studio, Firebase Hosting, or `ALLOWED_APP_HOSTS`. | `src/lib/security/http.ts` (lines 39–112), `server.ts` (lines 2750, 2792, 2830, 2848, 3022), `.env.example` |
| **Medium–High** | Hand-rolled `req.body` parsing and missing bounds checks across core mutations (goals, milestones, tasks, savings, holdings, workout programs, custom exercises, meal plans, reading sessions, quest claims, account import) allowing `Infinity`, negative/zero IDs, or oversized payloads. | Added strict Zod schemas with `.finite()`, `.strict()`, date regexes, and array/string size limits; enforced 32-bit positive integer parsing via `parsePositiveIntId`. | `src/lib/validation/schemas.ts` (lines 573–678), `src/lib/security/http.ts` (lines 3–9), `server.ts` |
| **Medium** | Global `10mb` JSON body limit, absence of rate limiting on AI/VIP-redemption/billing/barcode endpoints, and concurrent duplicate claims on quest/ad reward endpoints. | Scoped the `10mb` JSON parser solely to `/api/physical/nutrition/analyze` (global cap set to `1mb`), added sliding-window per-user/IP rate limiters (`aiRateLimiter`, `redeemRateLimiter`, `barcodeRateLimiter`, `billingRateLimiter`), and serialized reward claims with `withUserKeyLock`. | `src/lib/security/http.ts` (lines 114–178), `server.ts` (lines 180–230, 1354, 1386, 1875, 1964, 2287, 2724–3020) |
| **Medium** | Live Stripe/PayPal connection diagnostics (`POST /api/billing/test-connections`) and sandbox diagnostic panel exposed to all signed-in users instead of admins only. | Restricted `POST /api/billing/test-connections` with `requireAdmin` and gated `<SandboxCredentialsGuide />` behind `data.isAdmin`. | `server.ts` (line 2902), `src/pages/SettingsPage.tsx` |
| **Medium** | Unvalidated external redirect URLs assigned to `window.location.href` or rendered in `<a href>` links from billing/onboarding API responses or store URLs. | Enforced `safeExternalHttpUrl` (allowing only `http:`, `https:`, and safe relative `/...` paths while blocking `javascript:`, `data:`, and `//` protocol-relative URLs). | `src/lib/security/http.ts` (lines 11–27), `src/contexts/BillingContext.tsx`, `src/components/settings/AffiliateProgram.tsx`, `src/components/billing/PaywallModal.tsx` |
| **Low–Medium** | Public workout ranking endpoint exposed email local-parts when display/username fields were blank, and server omitted standard HTTP security headers and `X-Powered-By` suppression. | Removed `email` selection from the leaderboard query (falling back to `Athlete #<id>`), disabled `x-powered-by`, enabled `trust proxy`, and set `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, and `Cross-Origin-Opener-Policy` headers without breaking iframe embedding. | `server.ts` (lines 181–190) |

## Safeguards Verified

| Safeguard | Verification Outcome | Location |
| :--- | :--- | :--- |
| **Token & Webhook Verification** | Firebase ID tokens are verified server-side via `firebase-admin`; Stripe webhooks require signature verification when configured; PayPal webhooks use PayPal `verify-webhook-signature`; RevenueCat webhooks and affiliate cron routes use `timingSafeEqual` secret comparison. | `src/middleware/auth.ts`, `src/services/billing.ts`, `server.ts` |
| **Database Query Safety & Ownership Isolation** | All PostgreSQL queries use Drizzle ORM parameterized bindings (`eq`, `and`, `sql` tagged templates) scoped by `req.dbUser!.id` — zero raw string-concatenated SQL or HTML sinks (`dangerouslySetInnerHTML`, `innerHTML`, `eval`). | `server.ts`, `src/services/*.ts` |
| **Privilege Escalation Prevention in Settings** | `settingsUpdateSchema` strips client-injected `planTier` fields so profile updates cannot alter subscription entitlements. | `src/lib/validation/schemas.ts`, `src/lib/billing/__tests__/billing.test.ts` |
| **CSV Formula Injection Neutralization** | Affiliate payout CSV export escapes leading `=`, `+`, `-`, `@`, `\t`, and `\r` characters with a leading quote. | `src/lib/billing/affiliates.ts`, `src/lib/billing/__tests__/affiliates.test.ts` |

## Remaining Operational & Dependency Recommendations

1. **Dependencies (`bun audit`)**: 29 transitive/development advisories were reported by `bun audit` (1 critical in `cross-spawn@7.0.6` under `@capacitor/cli` and `vite-plugin-pwa`, 22 high including `node-tar@7.5.23` in `@capacitor/cli` and `@grpc/grpc-js`/`websocket-driver` in `firebase` / `firebase-admin`, plus 5 moderate in `esbuild`/`vite`/`tsx`/`drizzle-kit` and 1 low). None expose an immediately reachable HTTP payload on runtime routes, as `@capacitor/cli` and `vite` plugins are build/CLI tooling, but upgrading `@capacitor/cli`, `vite-plugin-pwa`, `vite`, `firebase`, and `firebase-admin` in a scheduled maintenance pass is recommended.
2. **Production Secrets Checklist**: Before production deployment, set strong values in the environment/secret manager for `APP_URL`, `REVENUECAT_SECRET_API_KEY`, `STRIPE_WEBHOOK_SECRET`, `PAYPAL_WEBHOOK_ID`, `AFFILIATE_CRON_SECRET`, and configure `ADMIN_EMAILS` explicitly.

---

## PoC Verification

All verification steps below were executed non-destructively against the patched codebase (`28/28` unit tests passing, TypeScript build & lint clean, and live HTTP server verified on port 3000).

1. **Mobile Entitlement Sync Guard (`src/services/billing.ts:1250-1278` & Live `POST /api/billing/mobile/sync`)**
   - Unauthenticated request check on live server (`curl -X POST http://localhost:3000/api/billing/mobile/sync` with `{"platform":"ios","isProActive":true}`) returned `401`.
   - At `src/services/billing.ts:1268-1275`, when `REVENUECAT_SECRET_API_KEY` is unset and no prior server-verified active subscription exists, passing `isProActive: true` throws a `503` error (`REVENUECAT_NOT_CONFIGURED`) instead of writing `planTier: 'pro'`.

2. **Host Header Origin Hardening (`src/lib/security/http.ts:72-112` & `server.ts:2750, 2792, 2830, 2848, 3022`)**
   - Verified in `src/lib/security/__tests__/security.test.ts`: sending `x-forwarded-host: evil-attacker.com` when `APP_URL` is `'MY_APP_URL'` resolves to `http://localhost:3000`, ignoring the untrusted host header, while explicitly allowlisted Cloud Run / AI Studio / `ALLOWED_APP_HOSTS` domains and valid `APP_URL` values resolve cleanly to HTTPS origins.

3. **URL Scheme Sanitization (`src/lib/security/http.ts:11-27`)**
   - Verified in `src/lib/security/__tests__/security.test.ts`: `safeExternalHttpUrl` rejects `javascript:alert(1)`, `data:text/html,...`, `vbscript:...`, and protocol-relative `//evil.example/...` URLs (returning `''`), while preserving valid `https://...`, `http://...`, and local `/...` paths used by `BillingContext.tsx`, `AffiliateProgram.tsx`, and `PaywallModal.tsx`.

4. **Strict Numeric, Schema & ID Validation (`src/lib/validation/schemas.ts:573-678` & `src/lib/security/http.ts:3-9`)**
   - Verified in `src/lib/security/__tests__/security.test.ts`: `parsePositiveIntId` rejects `0`, `-5`, floats, non-numeric strings, and out-of-range integers; `goalUpdateSchema`, `savingsGoalUpdateSchema`, `holdingUpdateSchema`, `workoutProgramCreateSchema`, `mealPlanCreateSchema`, `readingSessionCreateSchema`, `claimQuestSchema`, and `accountImportSchema` reject `Infinity`, `NaN`, malformed dates, extra properties, and oversized arrays.

5. **Rate Limiting & Concurrency Serialization (`src/lib/security/http.ts:121-178` & `server.ts:191-214, 1875, 1964`)**
   - Verified in `src/lib/security/__tests__/security.test.ts`: `createSlidingWindowRateLimiter` returns HTTP `429` with `Retry-After` once a user exceeds their per-window quota without blocking separate users, and `withUserKeyLock` guarantees `maxConcurrent === 1` for concurrent reward-claim invocations sharing the same user lock key.

6. **Admin Route Restriction & Security Headers (`server.ts:181-190, 2902`)**
   - Verified via live `curl -si http://localhost:3000/api/health`: response includes `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(self), microphone=(), geolocation=()`, `Cross-Origin-Opener-Policy: same-origin-allow-popups`, and omits `X-Powered-By`.
   - Verified `POST /api/billing/test-connections` unauthenticated call returned `401` and route middleware enforces `requireAuth, requireAdmin`.
