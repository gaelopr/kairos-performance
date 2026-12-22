-- Phase 3: Exact Money Migration (double_precision -> bigint *_cents)
-- Converts all monetary columns to integer centavos using ROUND(x * 100)::bigint.

ALTER TABLE "net_worth_items" ADD COLUMN IF NOT EXISTS "amount_cents" bigint;
UPDATE "net_worth_items" SET "amount_cents" = ROUND("amount" * 100)::bigint WHERE "amount_cents" IS NULL;
ALTER TABLE "net_worth_items" ALTER COLUMN "amount_cents" SET NOT NULL;
ALTER TABLE "net_worth_items" DROP COLUMN IF EXISTS "amount";

ALTER TABLE "transactions" ADD COLUMN IF NOT EXISTS "amount_cents" bigint;
UPDATE "transactions" SET "amount_cents" = ROUND("amount" * 100)::bigint WHERE "amount_cents" IS NULL;
ALTER TABLE "transactions" ALTER COLUMN "amount_cents" SET NOT NULL;
ALTER TABLE "transactions" DROP COLUMN IF EXISTS "amount";

ALTER TABLE "budgets" ADD COLUMN IF NOT EXISTS "monthly_limit_cents" bigint;
UPDATE "budgets" SET "monthly_limit_cents" = ROUND("monthly_limit" * 100)::bigint WHERE "monthly_limit_cents" IS NULL;
ALTER TABLE "budgets" ALTER COLUMN "monthly_limit_cents" SET NOT NULL;
ALTER TABLE "budgets" DROP COLUMN IF EXISTS "monthly_limit";

ALTER TABLE "savings_goals" ADD COLUMN IF NOT EXISTS "target_amount_cents" bigint;
ALTER TABLE "savings_goals" ADD COLUMN IF NOT EXISTS "current_amount_cents" bigint;
ALTER TABLE "savings_goals" ADD COLUMN IF NOT EXISTS "monthly_contribution_cents" bigint;
UPDATE "savings_goals"
SET
  "target_amount_cents" = ROUND("target_amount" * 100)::bigint,
  "current_amount_cents" = ROUND("current_amount" * 100)::bigint,
  "monthly_contribution_cents" = ROUND("monthly_contribution" * 100)::bigint
WHERE "target_amount_cents" IS NULL
   OR "current_amount_cents" IS NULL
   OR "monthly_contribution_cents" IS NULL;
ALTER TABLE "savings_goals" ALTER COLUMN "target_amount_cents" SET NOT NULL;
ALTER TABLE "savings_goals" ALTER COLUMN "current_amount_cents" SET DEFAULT 0;
ALTER TABLE "savings_goals" ALTER COLUMN "current_amount_cents" SET NOT NULL;
ALTER TABLE "savings_goals" ALTER COLUMN "monthly_contribution_cents" SET DEFAULT 0;
ALTER TABLE "savings_goals" ALTER COLUMN "monthly_contribution_cents" SET NOT NULL;
ALTER TABLE "savings_goals" DROP COLUMN IF EXISTS "target_amount";
ALTER TABLE "savings_goals" DROP COLUMN IF EXISTS "current_amount";
ALTER TABLE "savings_goals" DROP COLUMN IF EXISTS "monthly_contribution";

ALTER TABLE "investment_holdings" ADD COLUMN IF NOT EXISTS "avg_purchase_price_cents" bigint;
ALTER TABLE "investment_holdings" ADD COLUMN IF NOT EXISTS "current_price_cents" bigint;
UPDATE "investment_holdings"
SET
  "avg_purchase_price_cents" = ROUND("avg_purchase_price" * 100)::bigint,
  "current_price_cents" = ROUND("current_price" * 100)::bigint
WHERE "avg_purchase_price_cents" IS NULL
   OR "current_price_cents" IS NULL;
ALTER TABLE "investment_holdings" ALTER COLUMN "avg_purchase_price_cents" SET NOT NULL;
ALTER TABLE "investment_holdings" ALTER COLUMN "current_price_cents" SET NOT NULL;
ALTER TABLE "investment_holdings" DROP COLUMN IF EXISTS "avg_purchase_price";
ALTER TABLE "investment_holdings" DROP COLUMN IF EXISTS "current_price";

ALTER TABLE "investment_contributions" ADD COLUMN IF NOT EXISTS "amount_cents" bigint;
UPDATE "investment_contributions" SET "amount_cents" = ROUND("amount" * 100)::bigint WHERE "amount_cents" IS NULL;
ALTER TABLE "investment_contributions" ALTER COLUMN "amount_cents" SET NOT NULL;
ALTER TABLE "investment_contributions" DROP COLUMN IF EXISTS "amount";
