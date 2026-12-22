import React, { useEffect, useState } from 'react';
import { Check, Fingerprint, Loader2, ShieldCheck, X } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext.tsx';
import { useAppPreferences } from '../../contexts/AppPreferencesContext.tsx';
import { useConfetti } from '../../contexts/ConfettiContext.tsx';
import {
  detectPlatformBiometricAvailable,
  registerBiometricCredential,
} from '../../lib/security/webauthnClient.ts';

const BIOMETRIC_NUDGE_DISMISSED_KEY = 'kairos_biometric_nudge_dismissed_v1';

export const BiometricSetupNudge: React.FC = () => {
  const { firebaseUser, data, applyWorkspacePatch } = useAuth();
  const { t } = useAppPreferences();
  const { celebrate } = useConfetti();
  const bn = t.core.dashboard.biometricNudge;

  const [hardwareReady, setHardwareReady] = useState(false);
  const [dismissed, setDismissed] = useState<boolean>(() => {
    try {
      return localStorage.getItem(BIOMETRIC_NUDGE_DISMISSED_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [justEnabled, setJustEnabled] = useState(false);

  const alreadyEnabled = Boolean(data?.preferences?.securitySettings?.biometricLockEnabled);
  const hasCredentials = (data?.webauthnCredentials?.length ?? 0) > 0;

  useEffect(() => {
    if (dismissed || alreadyEnabled || hasCredentials) return;
    let active = true;
    void detectPlatformBiometricAvailable().then((available) => {
      if (active) setHardwareReady(available);
    });
    return () => {
      active = false;
    };
  }, [dismissed, alreadyEnabled, hasCredentials]);

  if (dismissed || alreadyEnabled || hasCredentials || (!hardwareReady && !justEnabled)) {
    return null;
  }

  const handleDismiss = () => {
    setDismissed(true);
    try {
      localStorage.setItem(BIOMETRIC_NUDGE_DISMISSED_KEY, '1');
    } catch {
      // ignore storage errors
    }
  };

  const handleEnable = async () => {
    if (busy || !firebaseUser?.uid) return;
    setBusy(true);
    setErrorMsg(null);
    try {
      const res = await registerBiometricCredential({
        enableLock: true,
        uid: firebaseUser.uid,
      });
      applyWorkspacePatch(res);
      setJustEnabled(true);
      celebrate({
        xp: 10,
        sound: 'xp',
        mood: 'happy',
        label: bn.enabledSuccess,
      });
    } catch {
      setErrorMsg(bn.errorMsg);
    } finally {
      setBusy(false);
    }
  };

  return (
    <section
      aria-label={bn.title}
      className="px-4 py-3.5 rounded-2xl bg-white dark:bg-[#18181B] border border-[#E4E2DC] dark:border-[#27272A] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
    >
      <div className="flex items-start gap-3 min-w-0">
        <div className="w-9 h-9 rounded-xl bg-teal-deep/10 dark:bg-teal-muted/15 flex items-center justify-center shrink-0 mt-0.5">
          {justEnabled ? (
            <ShieldCheck className="w-4 h-4 text-teal-deep dark:text-teal-muted" />
          ) : (
            <Fingerprint className="w-4 h-4 text-teal-deep dark:text-teal-muted" />
          )}
        </div>
        <div className="min-w-0">
          <h3 className="text-sm font-semibold text-[#161615] dark:text-ivory">
            {justEnabled ? bn.enabledSuccess : bn.title}
          </h3>
          <p className="text-xs text-[#6F6F6A] dark:text-gray-soft leading-relaxed mt-0.5">
            {bn.subtitle}
          </p>
          {errorMsg && (
            <p className="text-xs text-[#DC2626] dark:text-[#F87171] mt-1">{errorMsg}</p>
          )}
        </div>
      </div>

      {justEnabled ? (
        <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-deep dark:text-teal-muted shrink-0">
          <Check className="w-4 h-4" />
          <span>{bn.enabledSuccess}</span>
        </div>
      ) : (
        <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
          <button
            type="button"
            disabled={busy}
            onClick={handleEnable}
            className="min-h-[44px] sm:min-h-[40px] px-3.5 py-2 rounded-xl bg-[#161615] text-white hover:bg-[#2E2E2B] dark:bg-ivory dark:text-navy dark:hover:bg-[#E4E4E7] text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap disabled:opacity-50"
          >
            {busy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Fingerprint className="w-3.5 h-3.5" />}
            <span>{busy ? bn.enablingBtn : bn.enableBtn}</span>
          </button>
          <button
            type="button"
            onClick={handleDismiss}
            aria-label={bn.dismissBtn}
            className="min-h-[44px] min-w-[44px] sm:min-h-[40px] sm:min-w-0 inline-flex items-center justify-center px-2.5 py-2 rounded-xl text-xs font-medium text-[#6F6F6A] hover:text-[#161615] dark:text-gray-soft dark:hover:text-ivory whitespace-nowrap"
          >
            <X className="w-4 h-4 sm:hidden" />
            <span className="hidden sm:inline">{bn.dismissBtn}</span>
          </button>
        </div>
      )}
    </section>
  );
};
