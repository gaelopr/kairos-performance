import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Fingerprint,
  Plus,
  ShieldCheck,
  Smartphone,
  Trash2,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext.tsx';
import { useAppPreferences } from '../../contexts/AppPreferencesContext.tsx';
import { apiRequest } from '../../lib/api.ts';
import { resolveIntlLocale } from '../../lib/utils/format.ts';
import {
  detectFriendlyDeviceLabel,
  detectPlatformBiometricAvailable,
  isWebAuthnSupported,
  markBiometricSessionUnlocked,
  registerBiometricCredential,
  removeBiometricCredential,
  verifyBiometricUnlock,
  WebAuthnClientError,
} from '../../lib/security/webauthnClient.ts';
import { Panel, SectionTitle } from '../ui/Primitives.tsx';
import type { SecuritySettings, WorkspacePatch } from '../../types/domain.ts';

const TIMEOUT_OPTIONS = [0, 1, 5, 15] as const;

export const BiometricSecurityPanel: React.FC = () => {
  const { firebaseUser, data, applyWorkspacePatch } = useAuth();
  const { language, t } = useAppPreferences();
  const bioT = t.growthSettings.biometricSecurity;

  const [supported] = useState<boolean>(() => isWebAuthnSupported());
  const [platformReady, setPlatformReady] = useState<boolean | null>(null);
  const [deviceLabel, setDeviceLabel] = useState<string>(() => detectFriendlyDeviceLabel());
  const [busyAction, setBusyAction] = useState<'register' | 'test' | 'toggle' | 'timeout' | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [notice, setNotice] = useState<{ kind: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    let active = true;
    void detectPlatformBiometricAvailable().then((available) => {
      if (active) setPlatformReady(available);
    });
    return () => {
      active = false;
    };
  }, []);

  if (!data) return null;

  const securitySettings: SecuritySettings = data.preferences.securitySettings ?? {
    biometricLockEnabled: false,
    biometricLockTimeoutMinutes: 0,
  };
  const credentials = data.webauthnCredentials ?? [];
  const intlLocale = resolveIntlLocale(language);

  const mapErrorToMessage = (err: unknown): string => {
    if (err instanceof WebAuthnClientError) {
      if (err.code === 'CANCELLED') return bioT.errorCancelled;
      if (err.code === 'ALREADY_REGISTERED') return bioT.errorAlreadyRegistered;
      if (err.code === 'SECURITY_ERROR') return bioT.errorSecurity;
      if (err.code === 'UNSUPPORTED') return bioT.errorUnsupported;
    }
    return (err as { message?: string })?.message || bioT.errorGeneric;
  };

  const handleRegisterDevice = async (enableLock = true) => {
    if (!supported) {
      setNotice({ kind: 'error', text: bioT.errorUnsupported });
      return;
    }
    setBusyAction('register');
    setNotice(null);
    try {
      const result = await registerBiometricCredential({
        deviceLabel,
        enableLock,
        uid: firebaseUser?.uid,
      });
      applyWorkspacePatch(result);
      setNotice({ kind: 'success', text: bioT.noticeRegistered });
    } catch (err) {
      setNotice({ kind: 'error', text: mapErrorToMessage(err) });
    } finally {
      setBusyAction(null);
    }
  };

  const handleToggleLock = async () => {
    const nextEnabled = !securitySettings.biometricLockEnabled;
    if (nextEnabled && credentials.length === 0) {
      await handleRegisterDevice(true);
      return;
    }

    setBusyAction('toggle');
    setNotice(null);
    try {
      const updated = await apiRequest<WorkspacePatch>('/api/settings', {
        method: 'PATCH',
        body: JSON.stringify({
          preferences: {
            securitySettings: {
              ...securitySettings,
              biometricLockEnabled: nextEnabled,
            },
          },
        }),
      });
      if (nextEnabled && firebaseUser?.uid) {
        markBiometricSessionUnlocked(firebaseUser.uid);
      }
      applyWorkspacePatch(updated);
      setNotice({
        kind: 'success',
        text: nextEnabled ? bioT.noticeEnabled : bioT.noticeDisabled,
      });
    } catch (err) {
      setNotice({ kind: 'error', text: mapErrorToMessage(err) });
    } finally {
      setBusyAction(null);
    }
  };

  const handleTimeoutChange = async (minutes: number) => {
    setBusyAction('timeout');
    setNotice(null);
    try {
      const updated = await apiRequest<WorkspacePatch>('/api/settings', {
        method: 'PATCH',
        body: JSON.stringify({
          preferences: {
            securitySettings: {
              ...securitySettings,
              biometricLockTimeoutMinutes: minutes,
            },
          },
        }),
      });
      applyWorkspacePatch(updated);
      setNotice({ kind: 'success', text: bioT.noticeTimeoutSaved });
    } catch (err) {
      setNotice({ kind: 'error', text: mapErrorToMessage(err) });
    } finally {
      setBusyAction(null);
    }
  };

  const handleTestBiometrics = async () => {
    if (!supported) {
      setNotice({ kind: 'error', text: bioT.errorUnsupported });
      return;
    }
    setBusyAction('test');
    setNotice(null);
    try {
      const result = await verifyBiometricUnlock(firebaseUser?.uid);
      applyWorkspacePatch({
        webauthnCredentials: credentials.map((c) =>
          c.credentialId === result.credentialId ? { ...c, lastUsedAt: result.lastUsedAt } : c
        ),
      });
      setNotice({ kind: 'success', text: bioT.noticeTestPassed });
    } catch (err) {
      setNotice({ kind: 'error', text: mapErrorToMessage(err) });
    } finally {
      setBusyAction(null);
    }
  };

  const handleRemoveDevice = async (id: number) => {
    setDeletingId(id);
    setNotice(null);
    try {
      const result = await removeBiometricCredential(id);
      applyWorkspacePatch(result);
      setNotice({ kind: 'success', text: bioT.noticeRemoved });
    } catch (err) {
      setNotice({ kind: 'error', text: mapErrorToMessage(err) });
    } finally {
      setDeletingId(null);
    }
  };

  const timeoutLabelFor = (minutes: number): string => {
    if (minutes === 1) return bioT.timeout1Min;
    if (minutes === 5) return bioT.timeout5Min;
    if (minutes === 15) return bioT.timeout15Min;
    return bioT.timeoutImmediate;
  };

  const formatTimestamp = (iso: string | null): string => {
    if (!iso) return bioT.neverUsed;
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return bioT.neverUsed;
    return date.toLocaleDateString(intlLocale, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <Panel className="p-5 sm:p-6 space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <Fingerprint className="w-5 h-5 text-teal-deep dark:text-teal-muted shrink-0 mt-0.5" />
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <SectionTitle title={bioT.panelTitle} subtitle={bioT.panelSubtitle} />
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <span
            className={`hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold ${
              securitySettings.biometricLockEnabled
                ? 'bg-[#E8F5F0] text-teal-deep dark:bg-[#132A24] dark:text-teal-muted'
                : 'bg-[#F2F0EB] text-[#6F6F6A] dark:bg-[#202024] dark:text-gray-soft'
            }`}
          >
            {securitySettings.biometricLockEnabled && <ShieldCheck className="w-3.5 h-3.5" />}
            {securitySettings.biometricLockEnabled ? bioT.enabledBadge : bioT.disabledBadge}
          </span>

          <button
            type="button"
            role="switch"
            aria-checked={securitySettings.biometricLockEnabled}
            disabled={busyAction !== null || (!supported && !securitySettings.biometricLockEnabled)}
            onClick={() => void handleToggleLock()}
            className={`relative before:absolute before:-inset-y-2 before:-inset-x-1 sm:before:hidden w-12 h-7 rounded-full p-0.5 transition-colors shrink-0 flex items-center disabled:opacity-50 ${
              securitySettings.biometricLockEnabled
                ? 'bg-teal-deep dark:bg-teal-muted justify-end'
                : 'bg-[#C9C6BE] dark:bg-[#3F3F46] justify-start'
            }`}
            aria-label={bioT.enableAria}
          >
            <span className="w-6 h-6 rounded-full bg-white dark:bg-navy shadow-xs" />
          </button>
        </div>
      </div>

      {!supported ? (
        <div className="p-3.5 rounded-xl border border-amber-accent/40 bg-[#FEF7EC] dark:bg-[#271F12] dark:border-amber-accent/30 flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 text-amber-deep dark:text-amber-accent shrink-0 mt-0.5" />
          <div className="text-xs space-y-0.5">
            <p className="font-semibold text-[#161615] dark:text-ivory">{bioT.unsupportedTitle}</p>
            <p className="text-[#6F6F6A] dark:text-gray-soft">{bioT.unsupportedDesc}</p>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <p className="text-xs text-[#6F6F6A] dark:text-gray-soft flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-teal-deep dark:text-teal-muted shrink-0" />
            <span>
              {platformReady === false ? bioT.noPlatformSensorHint : bioT.platformReadyHint}
            </span>
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block">
              <span className="text-xs font-medium text-[#6F6F6A] dark:text-gray-soft">
                {bioT.deviceLabelInput}
              </span>
              <input
                type="text"
                maxLength={80}
                value={deviceLabel}
                onChange={(e) => setDeviceLabel(e.target.value)}
                placeholder={bioT.deviceLabelPlaceholder}
                className="mt-1 w-full min-h-[44px] px-3 py-2 text-sm bg-white dark:bg-[#141417] text-[#161615] dark:text-ivory border border-[#E4E2DC] dark:border-[#27272A] rounded-xl"
              />
            </label>

            <label className="block">
              <span className="text-xs font-medium text-[#6F6F6A] dark:text-gray-soft">
                {bioT.timeoutLabel}
              </span>
              <select
                value={securitySettings.biometricLockTimeoutMinutes}
                disabled={busyAction !== null}
                onChange={(e) => void handleTimeoutChange(Number(e.target.value))}
                className="mt-1 w-full min-h-[44px] px-3 py-2 text-sm bg-white dark:bg-[#141417] text-[#161615] dark:text-ivory border border-[#E4E2DC] dark:border-[#27272A] rounded-xl"
              >
                {TIMEOUT_OPTIONS.map((mins) => (
                  <option key={mins} value={mins}>
                    {timeoutLabelFor(mins)}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              disabled={busyAction !== null}
              onClick={() => void handleRegisterDevice(true)}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-[#161615] text-white hover:bg-[#2E2E2B] dark:bg-ivory dark:text-navy dark:hover:bg-[#E4E4E7] text-xs font-semibold inline-flex items-center gap-2 disabled:opacity-50"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>
                {busyAction === 'register'
                  ? bioT.registeringBtn
                  : credentials.length === 0
                  ? bioT.setupDeviceBtn
                  : bioT.addDeviceBtn}
              </span>
            </button>

            {credentials.length > 0 && (
              <button
                type="button"
                disabled={busyAction !== null}
                onClick={() => void handleTestBiometrics()}
                className="min-h-[44px] px-4 py-2 rounded-xl border border-[#E4E2DC] bg-[#F8F7F4] hover:bg-[#F2F0EB] dark:border-[#27272A] dark:bg-[#141417] dark:hover:bg-[#202024] text-xs font-medium text-[#161615] dark:text-ivory inline-flex items-center gap-2 disabled:opacity-50"
              >
                <Fingerprint className="w-3.5 h-3.5 text-teal-deep dark:text-teal-muted" />
                <span>{busyAction === 'test' ? bioT.verifyingBtn : bioT.testBiometricBtn}</span>
              </button>
            )}
          </div>
        </div>
      )}

      <div className="pt-2 border-t border-[#E4E2DC] dark:border-[#27272A] space-y-2.5">
        <div className="text-xs font-semibold text-[#161615] dark:text-ivory">
          {bioT.registeredDevicesTitle} ({credentials.length})
        </div>

        {credentials.length === 0 ? (
          <p className="text-xs text-[#6F6F6A] dark:text-gray-soft">{bioT.noDevicesYet}</p>
        ) : (
          <div className="space-y-2">
            {credentials.map((cred) => (
              <div
                key={cred.id}
                className="flex items-center justify-between gap-3 p-3 rounded-xl border border-[#E4E2DC] dark:border-[#27272A] bg-[#F8F7F4] dark:bg-[#141417]"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <Smartphone className="w-4 h-4 text-teal-deep dark:text-teal-muted shrink-0" />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#161615] dark:text-ivory truncate">
                      {cred.deviceLabel}
                    </p>
                    <p className="text-[11px] text-[#6F6F6A] dark:text-gray-soft truncate">
                      {bioT.addedOnLabel} {formatTimestamp(cred.createdAt)} · {bioT.lastUsedLabel}{' '}
                      {formatTimestamp(cred.lastUsedAt)}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={deletingId === cred.id}
                  onClick={() => void handleRemoveDevice(cred.id)}
                  aria-label={bioT.removeDeviceAria}
                  className="min-h-[44px] min-w-[44px] sm:min-h-[36px] sm:min-w-[36px] px-2.5 py-1.5 rounded-lg border border-[#E4E2DC] dark:border-[#27272A] text-[#6F6F6A] hover:text-amber-deep hover:border-amber-accent dark:text-gray-soft dark:hover:text-amber-accent transition-colors inline-flex items-center justify-center shrink-0 disabled:opacity-50"
                >
                  {deletingId === cred.id ? (
                    <span className="text-[11px]">{bioT.removingBtn}</span>
                  ) : (
                    <Trash2 className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {notice && (
        <div
          className={`p-3 rounded-xl border text-xs flex items-center gap-2 ${
            notice.kind === 'error'
              ? 'border-amber-accent/40 bg-[#FEF7EC] text-amber-deep dark:bg-[#271F12] dark:text-amber-accent'
              : 'border-[#E4E2DC] dark:border-[#27272A] bg-[#F8F7F4] dark:bg-[#141417] text-[#454542] dark:text-graphite'
          }`}
        >
          {notice.kind === 'error' ? (
            <AlertCircle className="w-4 h-4 shrink-0" />
          ) : (
            <CheckCircle2 className="w-4 h-4 text-teal-deep dark:text-teal-muted shrink-0" />
          )}
          <span>{notice.text}</span>
        </div>
      )}
    </Panel>
  );
};
