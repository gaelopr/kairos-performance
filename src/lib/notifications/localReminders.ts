import { Capacitor } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';
import type { AppLanguage, ReminderSettings } from '../../types/domain.ts';
import { getGrowthSettingsTranslations } from '../i18n/bundles/growthSettings.ts';
import { dayKeyForUser, detectBrowserTimeZone } from '../utils/day.ts';

export const DEFAULT_REMINDER_SETTINGS: ReminderSettings = {
  enabled: false,
  streakReminderTime: '20:00',
  habitReminderTime: '08:00',
  weeklyReviewReminder: true,
  streakProtectionAlert: true,
};

const STREAK_NOTIFICATION_ID = 101;
const HABIT_NOTIFICATION_ID = 102;
const WEEKLY_NOTIFICATION_ID = 103;
const WEB_FIRED_STORAGE_KEY = 'kairos_web_reminders_fired_v1';

export type ReminderPermissionStatus = 'granted' | 'denied' | 'prompt' | 'unsupported';

function parseHourMinute(hhmm: string, fallbackHour: number, fallbackMinute: number) {
  const match = (hhmm || '').match(/^(\d{2}):(\d{2})$/);
  if (!match) return { hour: fallbackHour, minute: fallbackMinute };
  const hour = Math.min(23, Math.max(0, Number(match[1])));
  const minute = Math.min(59, Math.max(0, Number(match[2])));
  return { hour, minute };
}

export async function getReminderPermissionStatus(): Promise<ReminderPermissionStatus> {
  if (Capacitor.isNativePlatform()) {
    try {
      const perm = await LocalNotifications.checkPermissions();
      if (perm.display === 'granted') return 'granted';
      if (perm.display === 'denied') return 'denied';
      return 'prompt';
    } catch {
      return 'unsupported';
    }
  }

  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  if (Notification.permission === 'granted') return 'granted';
  if (Notification.permission === 'denied') return 'denied';
  return 'prompt';
}

export async function requestReminderPermissions(): Promise<ReminderPermissionStatus> {
  if (Capacitor.isNativePlatform()) {
    try {
      const perm = await LocalNotifications.requestPermissions();
      if (perm.display === 'granted') return 'granted';
      if (perm.display === 'denied') return 'denied';
      return 'prompt';
    } catch {
      return 'unsupported';
    }
  }

  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  try {
    const res = await Notification.requestPermission();
    if (res === 'granted') return 'granted';
    if (res === 'denied') return 'denied';
    return 'prompt';
  } catch {
    return 'unsupported';
  }
}

export async function syncLocalReminders(
  settings: ReminderSettings | undefined,
  language: AppLanguage | string,
  currentStreak = 0
): Promise<{ scheduled: boolean; mode: 'native' | 'web' | 'off'; permission: ReminderPermissionStatus }> {
  const cfg = { ...DEFAULT_REMINDER_SETTINGS, ...settings };
  const remT = getGrowthSettingsTranslations(language).reminders;
  const permission = await getReminderPermissionStatus();

  if (Capacitor.isNativePlatform()) {
    try {
      const pending = await LocalNotifications.getPending();
      const idsToCancel = pending.notifications
        .map((n) => ({ id: n.id }))
        .filter((n) => [STREAK_NOTIFICATION_ID, HABIT_NOTIFICATION_ID, WEEKLY_NOTIFICATION_ID].includes(n.id));
      if (idsToCancel.length > 0) {
        await LocalNotifications.cancel({ notifications: idsToCancel });
      }

      if (!cfg.enabled || permission !== 'granted') {
        return { scheduled: false, mode: cfg.enabled ? 'native' : 'off', permission };
      }

      const streakTime = parseHourMinute(cfg.streakReminderTime, 20, 0);
      const habitTime = parseHourMinute(cfg.habitReminderTime, 8, 0);

      const notifications: Array<{
        id: number;
        title: string;
        body: string;
        schedule: { on: { hour: number; minute: number; weekday?: number }; allowWhileIdle: boolean };
      }> = [
        {
          id: HABIT_NOTIFICATION_ID,
          title: remT.notifHabitTitle,
          body: remT.notifHabitBody,
          schedule: {
            on: { hour: habitTime.hour, minute: habitTime.minute },
            allowWhileIdle: true,
          },
        },
        {
          id: STREAK_NOTIFICATION_ID,
          title:
            currentStreak > 0
              ? remT.notifStreakActiveTitle.replace('{streak}', String(currentStreak))
              : remT.notifStreakKeepTitle,
          body: remT.notifStreakBody,
          schedule: {
            on: { hour: streakTime.hour, minute: streakTime.minute },
            allowWhileIdle: true,
          },
        },
      ];

      if (cfg.weeklyReviewReminder) {
        notifications.push({
          id: WEEKLY_NOTIFICATION_ID,
          title: remT.notifWeeklyTitle,
          body: remT.notifWeeklyBody,
          schedule: {
            on: { weekday: 1, hour: 19, minute: 0 }, // Sunday 19:00
            allowWhileIdle: true,
          },
        });
      }

      await LocalNotifications.schedule({ notifications });
      return { scheduled: true, mode: 'native', permission };
    } catch {
      return { scheduled: false, mode: 'native', permission };
    }
  }

  return {
    scheduled: cfg.enabled && permission === 'granted',
    mode: cfg.enabled ? 'web' : 'off',
    permission,
  };
}

export async function sendTestLocalReminder(language: AppLanguage | string): Promise<boolean> {
  const remT = getGrowthSettingsTranslations(language).reminders;
  const title = remT.notifTestTitle;
  const body = remT.notifTestBody;

  if (Capacitor.isNativePlatform()) {
    try {
      const perm = await requestReminderPermissions();
      if (perm !== 'granted') return false;
      await LocalNotifications.schedule({
        notifications: [
          {
            id: 999,
            title,
            body,
            schedule: { at: new Date(Date.now() + 1500) },
          },
        ],
      });
      return true;
    } catch {
      return false;
    }
  }

  if (typeof window !== 'undefined' && 'Notification' in window) {
    const perm = await requestReminderPermissions();
    if (perm === 'granted') {
      new Notification(title, { body });
      return true;
    }
  }
  return false;
}

export function checkAndFireWebReminderTick(
  settings: ReminderSettings | undefined,
  language: AppLanguage | string,
  currentStreak = 0
) {
  if (Capacitor.isNativePlatform() || typeof window === 'undefined') return;
  const cfg = { ...DEFAULT_REMINDER_SETTINGS, ...settings };
  if (!cfg.enabled || !('Notification' in window) || Notification.permission !== 'granted') return;

  const now = new Date();
  const todayStr = dayKeyForUser(detectBrowserTimeZone(), now);
  const currentHHMM = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  const remT = getGrowthSettingsTranslations(language).reminders;

  let firedMap: Record<string, string> = {};
  try {
    firedMap = JSON.parse(window.localStorage.getItem(WEB_FIRED_STORAGE_KEY) || '{}');
  } catch {
    firedMap = {};
  }

  const maybeNotify = (key: string, title: string, body: string) => {
    if (firedMap[key] === todayStr) return;
    firedMap[key] = todayStr;
    try {
      window.localStorage.setItem(WEB_FIRED_STORAGE_KEY, JSON.stringify(firedMap));
      new Notification(title, { body });
    } catch {
      // ignore
    }
  };

  if (currentHHMM === cfg.habitReminderTime) {
    maybeNotify('habit', remT.webHabitTitle, remT.webHabitBody);
  }

  if (currentHHMM === cfg.streakReminderTime) {
    maybeNotify(
      'streak',
      currentStreak > 0
        ? remT.notifStreakActiveTitle.replace('{streak}', String(currentStreak))
        : remT.notifStreakKeepTitle,
      remT.webStreakBody
    );
  }
}
