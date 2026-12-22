import React, { useEffect, useState } from 'react';
import { Bell, Check, Send } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext.tsx';
import { useAppPreferences } from '../../contexts/AppPreferencesContext.tsx';
import { apiRequest } from '../../lib/api.ts';
import {
  DEFAULT_REMINDER_SETTINGS,
  getReminderPermissionStatus,
  type ReminderPermissionStatus,
  requestReminderPermissions,
  sendTestLocalReminder,
  syncLocalReminders,
} from '../../lib/notifications/localReminders.ts';
import { Panel, SectionTitle } from '../ui/Primitives.tsx';
import type { ReminderSettings, WorkspacePatch } from '../../types/domain.ts';

export const RemindersPanel: React.FC = () => {
  const { data, applyWorkspacePatch } = useAuth();
  const { language, t } = useAppPreferences();
  const remT = t.growthSettings.reminders;

  const saved = data?.preferences.reminderSettings;
  const [settings, setSettings] = useState<ReminderSettings>({
    ...DEFAULT_REMINDER_SETTINGS,
    ...saved,
  });
  const [permission, setPermission] = useState<ReminderPermissionStatus>('prompt');
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    setSettings({ ...DEFAULT_REMINDER_SETTINGS, ...saved });
  }, [saved]);

  useEffect(() => {
    void getReminderPermissionStatus().then(setPermission);
  }, []);

  if (!data) return null;

  const persistReminders = async (next: ReminderSettings) => {
    setSettings(next);
    setSaving(true);
    setNotice(null);
    try {
      let currentPerm = permission;
      if (next.enabled && currentPerm !== 'granted') {
        currentPerm = await requestReminderPermissions();
        setPermission(currentPerm);
      }

      const updated = await apiRequest<WorkspacePatch>('/api/settings', {
        method: 'PATCH',
        body: JSON.stringify({
          preferences: {
            reminderSettings: next,
          },
        }),
      });
      applyWorkspacePatch(updated);

      const syncResult = await syncLocalReminders(next, language, data.streakSummary.currentStreak);
      if (next.enabled && syncResult.permission === 'denied') {
        setNotice(remT.noticeSavedBlocked);
      } else if (next.enabled) {
        setNotice(remT.noticeScheduled);
      } else {
        setNotice(remT.noticePaused);
      }
    } catch {
      setNotice(remT.noticeSaveError);
    } finally {
      setSaving(false);
    }
  };

  const handleTest = async () => {
    setNotice(null);
    const ok = await sendTestLocalReminder(language);
    const nextPerm = await getReminderPermissionStatus();
    setPermission(nextPerm);
    setNotice(ok ? remT.noticeTestSent : remT.noticeTestBlocked);
  };

  return (
    <Panel className="p-5 sm:p-6 space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <Bell className="w-5 h-5 text-teal-deep dark:text-teal-muted shrink-0 mt-0.5" />
          <SectionTitle title={remT.panelTitle} subtitle={remT.panelSubtitle} />
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={settings.enabled}
          disabled={saving}
          onClick={() => void persistReminders({ ...settings, enabled: !settings.enabled })}
          className={`w-12 h-7 rounded-full p-0.5 transition-colors shrink-0 flex items-center ${
            settings.enabled
              ? 'bg-teal-deep dark:bg-teal-muted justify-end'
              : 'bg-[#C9C6BE] dark:bg-[#3F3F46] justify-start'
          }`}
          aria-label={remT.enableAria}
        >
          <span className="w-6 h-6 rounded-full bg-white dark:bg-navy shadow-xs" />
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <label className="block">
          <span className="text-xs font-medium text-[#6F6F6A] dark:text-gray-soft">
            {remT.morningLabel}
          </span>
          <input
            type="time"
            value={settings.habitReminderTime}
            onChange={(e) => setSettings((prev) => ({ ...prev, habitReminderTime: e.target.value }))}
            className="mt-1 w-full min-h-[44px] px-3 py-2 text-sm font-mono border border-[#E4E2DC] dark:border-[#27272A] rounded-xl tabular-nums"
          />
        </label>

        <label className="block">
          <span className="text-xs font-medium text-[#6F6F6A] dark:text-gray-soft">
            {remT.eveningLabel}
          </span>
          <input
            type="time"
            value={settings.streakReminderTime}
            onChange={(e) => setSettings((prev) => ({ ...prev, streakReminderTime: e.target.value }))}
            className="mt-1 w-full min-h-[44px] px-3 py-2 text-sm font-mono border border-[#E4E2DC] dark:border-[#27272A] rounded-xl tabular-nums"
          />
        </label>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={() =>
            setSettings((prev) => ({ ...prev, streakProtectionAlert: !prev.streakProtectionAlert }))
          }
          className={`min-h-[44px] px-3.5 py-2.5 rounded-xl border text-left flex items-center justify-between gap-2 text-xs ${
            settings.streakProtectionAlert
              ? 'border-teal-deep bg-[#E8F5F0]/60 text-[#161615] dark:border-teal-muted dark:bg-[#202024] dark:text-ivory'
              : 'border-[#E4E2DC] bg-[#F8F7F4] text-[#6F6F6A] dark:border-[#27272A] dark:bg-[#141417] dark:text-gray-soft'
          }`}
        >
          <span className="font-medium">{remT.streakProtection}</span>
          {settings.streakProtectionAlert && (
            <Check className="w-4 h-4 text-teal-deep dark:text-teal-muted shrink-0" />
          )}
        </button>

        <button
          type="button"
          onClick={() =>
            setSettings((prev) => ({ ...prev, weeklyReviewReminder: !prev.weeklyReviewReminder }))
          }
          className={`min-h-[44px] px-3.5 py-2.5 rounded-xl border text-left flex items-center justify-between gap-2 text-xs ${
            settings.weeklyReviewReminder
              ? 'border-teal-deep bg-[#E8F5F0]/60 text-[#161615] dark:border-teal-muted dark:bg-[#202024] dark:text-ivory'
              : 'border-[#E4E2DC] bg-[#F8F7F4] text-[#6F6F6A] dark:border-[#27272A] dark:bg-[#141417] dark:text-gray-soft'
          }`}
        >
          <span className="font-medium">{remT.weeklyReviewSunday}</span>
          {settings.weeklyReviewReminder && (
            <Check className="w-4 h-4 text-teal-deep dark:text-teal-muted shrink-0" />
          )}
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-2.5 pt-1">
        <button
          type="button"
          disabled={saving}
          onClick={() => void persistReminders(settings)}
          className="min-h-[44px] px-4 py-2 rounded-xl bg-[#161615] text-white hover:bg-[#2E2E2B] dark:bg-ivory dark:text-navy text-xs font-semibold disabled:opacity-50"
        >
          {saving ? remT.saving : remT.saveTimesBtn}
        </button>
        <button
          type="button"
          onClick={() => void handleTest()}
          className="min-h-[44px] px-4 py-2 rounded-xl border border-[#E4E2DC] bg-[#F8F7F4] hover:bg-[#F2F0EB] dark:border-[#27272A] dark:bg-[#141417] dark:hover:bg-[#202024] text-xs font-medium text-[#161615] dark:text-ivory inline-flex items-center gap-1.5"
        >
          <Send className="w-3.5 h-3.5" />
          <span>{remT.testAlertBtn}</span>
        </button>
        <span className="text-[11px] text-[#6F6F6A] dark:text-gray-soft">
          {remT.permissionLabel}{' '}
          <strong className="font-mono">{permission}</strong>
        </span>
      </div>

      {notice && (
        <div className="p-3 rounded-xl border border-[#E4E2DC] dark:border-[#27272A] bg-[#F8F7F4] dark:bg-[#141417] text-xs text-[#454542] dark:text-graphite">
          {notice}
        </div>
      )}
    </Panel>
  );
};
