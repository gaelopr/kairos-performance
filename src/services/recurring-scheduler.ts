import { and, asc, desc, eq, inArray, lte } from 'drizzle-orm';
import { db } from '../db/index.ts';
import { profiles, recurringTransactions, transactions } from '../db/schema.ts';
import {
  advanceScheduleDate,
  collectDueOccurrences,
} from '../lib/economic/recurringScheduler.ts';
import { withUserKeyLock } from '../lib/security/http.ts';
import { dayKeyForUser } from '../lib/utils/day.ts';
import type { RecurringFrequency, RecurringRuleItem, TransactionItem } from '../types/domain.ts';

export function serializeRecurringRuleRow(
  row: typeof recurringTransactions.$inferSelect
): RecurringRuleItem {
  const freq: RecurringFrequency =
    row.frequency === 'weekly' || row.frequency === 'yearly' ? row.frequency : 'monthly';
  return {
    id: row.id,
    type: row.type === 'income' ? 'income' : 'expense',
    category: row.category,
    amountCents: row.amountCents,
    description: row.description,
    frequency: freq,
    dayOfMonth: row.dayOfMonth,
    startDate: row.startDate,
    nextRunDate: row.nextRunDate,
    lastRunDate: row.lastRunDate ?? null,
    endDate: row.endDate ?? null,
    isSubscription: Boolean(row.isSubscription),
    active: Boolean(row.active),
    autoPost: Boolean(row.autoPost),
  };
}

export async function listUserRecurringRules(userId: number): Promise<RecurringRuleItem[]> {
  const rows = await db
    .select()
    .from(recurringTransactions)
    .where(eq(recurringTransactions.userId, userId))
    .orderBy(desc(recurringTransactions.active), asc(recurringTransactions.nextRunDate), desc(recurringTransactions.id));
  return rows.map(serializeRecurringRuleRow);
}

/**
 * Evaluates all active auto-post recurring rules for a user up to todayDate (YYYY-MM-DD in user's TZ),
 * inserts any missing due ledger transactions, and advances each rule's nextRunDate.
 * Serialized with a per-user lock and guarded against duplicate (recurringRuleId, occurredOn) inserts.
 */
export async function processDueRecurringTransactions(
  userId: number,
  todayDate: string
): Promise<{ createdTransactions: TransactionItem[]; rules: RecurringRuleItem[] }> {
  return withUserKeyLock(`recurring:${userId}`, async () => {
    const dueRules = await db
      .select()
      .from(recurringTransactions)
      .where(
        and(
          eq(recurringTransactions.userId, userId),
          eq(recurringTransactions.active, true),
          eq(recurringTransactions.autoPost, true),
          lte(recurringTransactions.nextRunDate, todayDate)
        )
      )
      .orderBy(asc(recurringTransactions.nextRunDate), asc(recurringTransactions.id));

    const createdTransactions: TransactionItem[] = [];

    for (const ruleRow of dueRules) {
      const rule = serializeRecurringRuleRow(ruleRow);
      const plan = collectDueOccurrences(rule, todayDate);
      if (plan.dueDates.length === 0) continue;

      const existingRows = await db
        .select({ occurredOn: transactions.occurredOn })
        .from(transactions)
        .where(
          and(
            eq(transactions.userId, userId),
            eq(transactions.recurringRuleId, rule.id),
            inArray(transactions.occurredOn, plan.dueDates)
          )
        );
      const existingDates = new Set(existingRows.map((r) => r.occurredOn));

      const datesToInsert = plan.dueDates.filter((d) => !existingDates.has(d));
      if (datesToInsert.length > 0) {
        const inserted = await db
          .insert(transactions)
          .values(
            datesToInsert.map((occurredOn) => ({
              userId,
              type: rule.type,
              category: rule.category,
              amountCents: rule.amountCents,
              description: rule.description,
              occurredOn,
              isRecurring: true,
              recurringInterval: rule.frequency,
              recurringRuleId: rule.id,
            }))
          )
          .returning();
        for (const tx of inserted) {
          createdTransactions.push({
            id: tx.id,
            type: tx.type === 'income' ? 'income' : 'expense',
            category: tx.category,
            amountCents: tx.amountCents,
            description: tx.description,
            occurredOn: tx.occurredOn,
            isRecurring: tx.isRecurring,
            recurringInterval: tx.recurringInterval,
            recurringRuleId: tx.recurringRuleId,
          });
        }
      }

      await db
        .update(recurringTransactions)
        .set({
          nextRunDate: plan.nextRunDateAfter,
          lastRunDate: plan.lastRunDateAfter ?? rule.lastRunDate,
          active: plan.exhaustedEndDate ? false : rule.active,
          updatedAt: new Date(),
        })
        .where(and(eq(recurringTransactions.id, rule.id), eq(recurringTransactions.userId, userId)));
    }

    const rules = await listUserRecurringRules(userId);
    return { createdTransactions, rules };
  });
}

/**
 * Manually triggers the next scheduled occurrence of a single recurring rule immediately.
 */
export async function runRecurringRuleNow(
  userId: number,
  ruleId: number,
  todayDate: string
): Promise<{ transaction: TransactionItem; rule: RecurringRuleItem } | null> {
  return withUserKeyLock(`recurring:${userId}`, async () => {
    const existing = await db
      .select()
      .from(recurringTransactions)
      .where(and(eq(recurringTransactions.id, ruleId), eq(recurringTransactions.userId, userId)));
    const ruleRow = existing[0];
    if (!ruleRow) return null;

    const rule = serializeRecurringRuleRow(ruleRow);
    const runDate = rule.nextRunDate <= todayDate ? rule.nextRunDate : todayDate;

    const [createdTx] = await db
      .insert(transactions)
      .values({
        userId,
        type: rule.type,
        category: rule.category,
        amountCents: rule.amountCents,
        description: rule.description,
        occurredOn: runDate,
        isRecurring: true,
        recurringInterval: rule.frequency,
        recurringRuleId: rule.id,
      })
      .returning();

    const nextRunDateAfter =
      runDate >= rule.nextRunDate
        ? advanceScheduleDate(rule.nextRunDate, rule.frequency, rule.dayOfMonth)
        : rule.nextRunDate;
    const exhaustedEndDate = Boolean(rule.endDate && nextRunDateAfter > rule.endDate);

    const [updatedRuleRow] = await db
      .update(recurringTransactions)
      .set({
        lastRunDate: runDate,
        nextRunDate: nextRunDateAfter,
        active: exhaustedEndDate ? false : rule.active,
        updatedAt: new Date(),
      })
      .where(and(eq(recurringTransactions.id, rule.id), eq(recurringTransactions.userId, userId)))
      .returning();

    if (!createdTx || !updatedRuleRow) return null;

    return {
      transaction: {
        id: createdTx.id,
        type: createdTx.type === 'income' ? 'income' : 'expense',
        category: createdTx.category,
        amountCents: createdTx.amountCents,
        description: createdTx.description,
        occurredOn: createdTx.occurredOn,
        isRecurring: createdTx.isRecurring,
        recurringInterval: createdTx.recurringInterval,
        recurringRuleId: createdTx.recurringRuleId,
      },
      rule: serializeRecurringRuleRow(updatedRuleRow),
    };
  });
}

/**
 * Background sweeper across all users with active due recurring rules.
 * Evaluates each user's timezone so schedules post cleanly on local billing/paydays.
 */
export async function sweepAllDueRecurringTransactions(): Promise<number> {
  // Include +14h ahead buffer in pre-filter so easternmost timezones (e.g. Pacific/Kiritimati) are checked cleanly
  const aheadDate = new Date(Date.now() + 14 * 3600 * 1000).toISOString().slice(0, 10);
  const candidateUsers = await db
    .selectDistinct({ userId: recurringTransactions.userId })
    .from(recurringTransactions)
    .where(
      and(
        eq(recurringTransactions.active, true),
        eq(recurringTransactions.autoPost, true),
        lte(recurringTransactions.nextRunDate, aheadDate)
      )
    );

  if (candidateUsers.length === 0) return 0;

  let postedCount = 0;
  for (const { userId } of candidateUsers) {
    try {
      const profileRows = await db
        .select({ timezone: profiles.timezone })
        .from(profiles)
        .where(eq(profiles.userId, userId));
      const userToday = dayKeyForUser(profileRows[0]);
      const result = await processDueRecurringTransactions(userId, userToday);
      postedCount += result.createdTransactions.length;
    } catch (err) {
      console.error(`Recurring transaction sweep failed for user ${userId}:`, err);
    }
  }
  return postedCount;
}
