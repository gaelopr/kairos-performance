import React, { useState } from 'react';
import { Check, ChevronRight, Download } from 'lucide-react';
import { useAppPreferences } from '../../contexts/AppPreferencesContext.tsx';
import { usePWAInstall } from '../../hooks/usePWAInstall.ts';
import type { MobileTargetPlatform } from '../../lib/pwa/platformDetection.ts';
import { getMobileDownloadCopy } from './downloadCopy.ts';
import { AndroidBadgeIcon, AppleBadgeIcon, MobileDownloadModal } from './MobileDownloadModal.tsx';

export const PWAInstallButton: React.FC<{ variant?: 'dark' | 'outline'; compactMobile?: boolean }> = ({
  variant = 'outline',
  compactMobile = false,
}) => {
  const { language, t } = useAppPreferences();
  const pwa = t.core.pwa;
  const copy = getMobileDownloadCopy(language);
  const { isInstallable, isInstalled, isIOS, isSafariOnIOS, recommendedTarget, install } =
    usePWAInstall();
  const [modalOpen, setModalOpen] = useState(false);

  if (isInstalled) {
    return null;
  }

  const baseClass =
    variant === 'dark'
      ? 'inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[var(--pe-text)] text-[var(--pe-surface)] hover:opacity-90 text-xs font-semibold active:scale-[0.98] transition-all whitespace-nowrap shrink-0 min-h-[44px]'
      : 'inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-lg border border-[var(--pe-border)] bg-[var(--pe-surface)] text-[var(--pe-text)] hover:bg-[var(--pe-inset)] text-xs font-medium active:scale-[0.98] transition-all whitespace-nowrap shrink-0 min-h-[44px]';

  const handleClick = async () => {
    if (isInstallable && recommendedTarget === 'android') {
      const outcome = await install();
      if (outcome !== 'accepted') {
        setModalOpen(true);
      }
      return;
    }
    setModalOpen(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className={baseClass}
        aria-label={isIOS ? pwa.installIphoneAria : copy.downloadAppBtn}
      >
        <Download className="w-4 h-4 shrink-0" />
        <span className={compactMobile ? 'hidden sm:inline' : ''}>
          {copy.downloadAppBtn}
        </span>
      </button>

      <MobileDownloadModal
        open={modalOpen}
        initialPlatform={recommendedTarget}
        isInstallable={isInstallable}
        isInstalled={isInstalled}
        isIOS={isIOS}
        isSafariOnIOS={isSafariOnIOS}
        onInstallAndroidNative={install}
        onClose={() => setModalOpen(false)}
      />
    </>
  );
};

export const MobileAppDownloadOptions: React.FC<{ layout?: 'inline' | 'cards' }> = ({
  layout = 'inline',
}) => {
  const { language } = useAppPreferences();
  const copy = getMobileDownloadCopy(language);
  const { isInstallable, isInstalled, isIOS, isSafariOnIOS, install } = usePWAInstall();

  const [modalTarget, setModalTarget] = useState<MobileTargetPlatform | null>(null);

  const handleAndroidClick = async () => {
    if (isInstallable) {
      const outcome = await install();
      if (outcome === 'accepted') return;
    }
    setModalTarget('android');
  };

  const handleIPhoneClick = () => {
    setModalTarget('ios');
  };

  return (
    <>
      <div className="space-y-3">
        {isInstalled && (
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[var(--pe-inset)] border border-[var(--pe-accent-teal)]/45 text-xs font-semibold text-[var(--pe-accent-teal)]">
            <Check className="w-3.5 h-3.5 shrink-0" />
            <span>{copy.installedBadge}</span>
          </div>
        )}

        {layout === 'cards' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={handleAndroidClick}
              className="min-h-[56px] p-3.5 rounded-xl bg-[var(--pe-inset)] border border-[var(--pe-border)] hover:border-[var(--pe-accent-teal)]/60 hover:bg-[var(--pe-control)] flex items-center gap-3 text-left transition-colors active:scale-[0.99]"
            >
              <div className="w-10 h-10 rounded-lg bg-[var(--pe-accent-teal)] text-white dark:text-[#08120F] flex items-center justify-center shrink-0">
                <AndroidBadgeIcon className="w-5 h-5" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-sm font-bold text-[var(--pe-text)] truncate">
                  {copy.androidBtn}
                </div>
                <div className="text-[11px] text-[var(--pe-text-muted)] truncate">
                  {copy.androidSub}
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-[var(--pe-text-muted)] shrink-0" />
            </button>

            <button
              type="button"
              onClick={handleIPhoneClick}
              className="min-h-[56px] p-3.5 rounded-xl bg-[var(--pe-inset)] border border-[var(--pe-border)] hover:border-[var(--pe-accent-teal)]/60 hover:bg-[var(--pe-control)] flex items-center gap-3 text-left transition-colors active:scale-[0.99]"
            >
              <div className="w-10 h-10 rounded-lg bg-[var(--pe-text)] text-[var(--pe-surface)] flex items-center justify-center shrink-0">
                <AppleBadgeIcon className="w-5 h-5" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-sm font-bold text-[var(--pe-text)] truncate">
                  {copy.iphoneBtn}
                </div>
                <div className="text-[11px] text-[var(--pe-text-muted)] truncate">
                  {copy.iphoneSub}
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-[var(--pe-text-muted)] shrink-0" />
            </button>
          </div>
        ) : (
          <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2.5">
            <button
              type="button"
              onClick={handleAndroidClick}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl bg-[var(--pe-inset)] border border-[var(--pe-border)] hover:border-[var(--pe-accent-teal)]/60 hover:bg-[var(--pe-control)] text-xs font-semibold text-[var(--pe-text)] active:scale-[0.98] transition-all whitespace-nowrap shrink-0"
            >
              <AndroidBadgeIcon className="w-4 h-4 text-[var(--pe-accent-teal)] shrink-0" />
              <span>{copy.androidBtn}</span>
            </button>

            <button
              type="button"
              onClick={handleIPhoneClick}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl bg-[var(--pe-inset)] border border-[var(--pe-border)] hover:border-[var(--pe-accent-teal)]/60 hover:bg-[var(--pe-control)] text-xs font-semibold text-[var(--pe-text)] active:scale-[0.98] transition-all whitespace-nowrap shrink-0"
            >
              <AppleBadgeIcon className="w-4 h-4 text-[var(--pe-text)] shrink-0" />
              <span>{copy.iphoneBtn}</span>
            </button>
          </div>
        )}
      </div>

      <MobileDownloadModal
        open={modalTarget !== null}
        initialPlatform={modalTarget ?? 'android'}
        isInstallable={isInstallable}
        isInstalled={isInstalled}
        isIOS={isIOS}
        isSafariOnIOS={isSafariOnIOS}
        onInstallAndroidNative={install}
        onClose={() => setModalTarget(null)}
      />
    </>
  );
};
