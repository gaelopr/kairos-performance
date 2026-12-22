import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Fingerprint, LogOut, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext.tsx';
import { useAppPreferences } from '../../contexts/AppPreferencesContext.tsx';
import {
  clearBiometricSessionUnlocked,
  isBiometricSessionUnlocked,
  isWebAuthnSupported,
  verifyBiometricUnlock,
  WebAuthnClientError,
} from '../../lib/security/webauthnClient.ts';

export const BiometricLockGate: React.FC = () => {
  const { firebaseUser, data, applyWorkspacePatch, logout } = useAuth();
  const { t } = useAppPreferences();
  const bioT = t.growthSettings.biometricSecurity;

  const uid = firebaseUser?.uid ?? '';
  const security = data?.preferences?.securitySettings;
  const credentials = data?.webauthnCredentials ?? [];
  const lockActive = Boolean(
    uid &&
      data?.profile?.onboardingCompleted &&
      security?.biometricLockEnabled &&
      credentials.length > 0 &&
      isWebAuthnSupported()
  );
  const timeoutMinutes = security?.biometricLockTimeoutMinutes ?? 0;

  const [locked, setLocked] = useState<boolean>(false);
  const [verifying, setVerifying] = useState<boolean>(false);
  const [errorText, setErrorText] = useState<string | null>(null);

  const prevLockActiveRef = useRef<boolean>(false);
  const hiddenAtRef = useRef<number | null>(null);

  useEffect(() => {
    const wasActive = prevLockActiveRef.current;
    prevLockActiveRef.current = lockActive;

    if (!lockActive) {
      setLocked(false);
      setErrorText(null);
      if (uid) clearBiometricSessionUnlocked(uid);
      return;
    }

    if (!wasActive && !isBiometricSessionUnlocked(uid)) {
      setLocked(true);
    }
  }, [lockActive, uid]);

  useEffect(() => {
    if (!lockActive || typeof document === 'undefined') return;

    const handleVisibility = () => {
      if (document.visibilityState === 'hidden') {
        hiddenAtRef.current = Date.now();
        return;
      }

      if (document.visibilityState === 'visible' && hiddenAtRef.current !== null) {
        const elapsedMs = Date.now() - hiddenAtRef.current;
        hiddenAtRef.current = null;
        const thresholdMs = timeoutMinutes <= 0 ? 5000 : timeoutMinutes * 60_000;
        if (elapsedMs >= thresholdMs) {
          clearBiometricSessionUnlocked(uid);
          setErrorText(null);
          setLocked(true);
        }
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, [lockActive, timeoutMinutes, uid]);

  const handleUnlock = useCallback(async () => {
    if (!uid || verifying) return;
    setVerifying(true);
    setErrorText(null);
    try {
      const result = await verifyBiometricUnlock(uid);
      applyWorkspacePatch({
        webauthnCredentials: credentials.map((c) =>
          c.credentialId === result.credentialId ? { ...c, lastUsedAt: result.lastUsedAt } : c
        ),
      });
      setLocked(false);
    } catch (err) {
      if (err instanceof WebAuthnClientError) {
        if (err.code === 'CANCELLED') {
          setErrorText(bioT.errorCancelled);
        } else if (err.code === 'SECURITY_ERROR') {
          setErrorText(bioT.errorSecurity);
        } else if (err.code === 'UNSUPPORTED') {
          setErrorText(bioT.errorUnsupported);
        } else {
          setErrorText(err.message || bioT.errorGeneric);
        }
      } else {
        setErrorText((err as { message?: string })?.message || bioT.errorGeneric);
      }
    } finally {
      setVerifying(false);
    }
  }, [applyWorkspacePatch, bioT, credentials, uid, verifying]);

  const handleSignOut = async () => {
    clearBiometricSessionUnlocked(uid);
    setLocked(false);
    await logout();
  };

  if (!locked || !lockActive) return null;

  const accountLabel =
    data?.profile?.fullName?.trim() || firebaseUser?.displayName || firebaseUser?.email || '';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={bioT.lockTitle}
      className="fixed inset-0 z-50 bg-[#F8F7F4]/98 dark:bg-navy/98 backdrop-blur-md flex items-center justify-center pt-[max(1.5rem,env(safe-area-inset-top))] pb-[max(1.5rem,env(safe-area-inset-bottom))] pl-[max(1.5rem,env(safe-area-inset-left))] pr-[max(1.5rem,env(safe-area-inset-right))]"
    >
      <div className="w-full max-w-sm bg-white dark:bg-[#18181B] border border-[#E4E2DC] dark:border-[#27272A] rounded-2xl p-6 sm:p-7 shadow-xl text-center space-y-5">
        <div className="mx-auto w-14 h-14 rounded-2xl bg-[#E8F5F0] dark:bg-[#132A24] flex items-center justify-center">
          <Fingerprint className="w-7 h-7 text-teal-deep dark:text-teal-muted" />
        </div>

        <div className="space-y-1.5">
          <h2 className="font-display text-xl font-semibold text-[#161615] dark:text-ivory">
            {bioT.lockTitle}
          </h2>
          <p className="text-xs leading-relaxed text-[#6F6F6A] dark:text-gray-soft">
            {bioT.lockSubtitle}
          </p>
        </div>

        {accountLabel && (
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#F2F0EB] dark:bg-[#202024] text-xs font-medium text-[#454542] dark:text-graphite">
            <ShieldCheck className="w-3.5 h-3.5 text-teal-deep dark:text-teal-muted shrink-0" />
            <span className="truncate max-w-[220px]">{accountLabel}</span>
          </div>
        )}

        {errorText && (
          <div className="p-3 rounded-xl border border-amber-accent/40 bg-[#FEF7EC] dark:bg-[#271F12] text-xs text-amber-deep dark:text-amber-accent">
            {errorText}
          </div>
        )}

        <div className="space-y-2.5 pt-1">
          <button
            type="button"
            disabled={verifying}
            onClick={() => void handleUnlock()}
            className="w-full min-h-[48px] px-4 py-2.5 rounded-xl bg-[#161615] text-white hover:bg-[#2C2C2A] dark:bg-ivory dark:text-navy dark:hover:bg-[#E4E4E7] text-sm font-semibold inline-flex items-center justify-center gap-2 transition-all active:scale-[0.98] disabled:opacity-60"
          >
            <Fingerprint className="w-4 h-4" />
            <span>{verifying ? bioT.unlockingBtn : bioT.unlockBtn}</span>
          </button>

          <button
            type="button"
            onClick={() => void handleSignOut()}
            className="w-full min-h-[44px] px-3 py-2 rounded-xl text-xs font-medium text-[#6F6F6A] hover:text-[#161615] dark:text-gray-soft dark:hover:text-ivory inline-flex items-center justify-center gap-1.5"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>{bioT.signOutFallbackBtn}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
