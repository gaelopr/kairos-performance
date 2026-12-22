import { eq } from 'drizzle-orm';
import { db } from './index.ts';
import {
  investmentPortfolios,
  profiles,
  userPreferences,
  users,
} from './schema.ts';

export async function getOrCreateUser(
  uid: string,
  email: string,
  displayName?: string | null,
  avatarUrl?: string | null
) {
  try {
    const result = await db
      .insert(users)
      .values({
        uid,
        email,
        displayName: displayName ?? null,
        avatarUrl: avatarUrl ?? null,
      })
      .onConflictDoUpdate({
        target: users.uid,
        set: {
          email,
          ...(displayName ? { displayName } : {}),
          ...(avatarUrl ? { avatarUrl } : {}),
        },
      })
      .returning();

    const user = result[0];
    if (!user) {
      throw new Error('User upsert returned no record.');
    }

    const trimmedDisplay = (displayName ?? '').trim();
    const nameParts = trimmedDisplay ? trimmedDisplay.split(/\s+/) : [];
    const initialFirstName = nameParts[0] ?? '';
    const initialLastName = nameParts.length > 1 ? nameParts.slice(1).join(' ') : '';
    const handleBase = (initialFirstName || email.split('@')[0] || 'kairos')
      .toLowerCase()
      .replace(/[^a-z0-9_]/g, '')
      .slice(0, 18) || 'user';
    const defaultUsername = `${handleBase}_${user.id}`;

    await db
      .insert(profiles)
      .values({
        userId: user.id,
        username: defaultUsername,
        firstName: initialFirstName,
        lastName: initialLastName,
        fullName: trimmedDisplay,
        currency: 'USD',
        planTier: 'free',
        onboardingCompleted: false,
        activePillars: ['economic', 'physical', 'mental'],
      })
      .onConflictDoNothing({ target: profiles.userId });

    await db
      .insert(userPreferences)
      .values({
        userId: user.id,
      })
      .onConflictDoNothing({ target: userPreferences.userId });

    const existingPortfolios = await db
      .select()
      .from(investmentPortfolios)
      .where(eq(investmentPortfolios.userId, user.id));

    if (existingPortfolios.length === 0) {
      await db.insert(investmentPortfolios).values({
        userId: user.id,
        name: 'Core Portfolio',
        description: 'Primary long-term investment portfolio',
        currency: 'USD',
      });
    }

    return user;
  } catch (error) {
    console.error('Database user upsert failed:', error);
    throw new Error('Failed to synchronize user account.', { cause: error });
  }
}
