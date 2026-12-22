import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  Lock,
  MoreVertical,
  PlusSquare,
  QrCode,
  Share,
  Share2,
  Smartphone,
  X,
} from 'lucide-react';
import { EASE_IN_FAST, EASE_OUT_EXPO, SPRING_SNAPPY } from '../../lib/motion/presets.ts';
import { useAppPreferences } from '../../contexts/AppPreferencesContext.tsx';
import type { MobileTargetPlatform } from '../../lib/pwa/platformDetection.ts';
import { isPrivatePreviewOrigin, normalizeCustomPublicUrl } from '../../lib/pwa/shareUrl.ts';
import { getMobileDownloadCopy, type MobileDownloadCopy } from './downloadCopy.ts';

interface MobileDownloadModalProps {
  open: boolean;
  initialPlatform: MobileTargetPlatform;
  isInstallable: boolean;
  isInstalled: boolean;
  isIOS: boolean;
  isSafariOnIOS: boolean;
  onInstallAndroidNative: () => Promise<'accepted' | 'dismissed' | 'unavailable'>;
  onClose: () => void;
}

export const AndroidBadgeIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
    <path d="M17.52 9.15l1.48-2.56a.5.5 0 10-.87-.5l-1.5 2.6a9.06 9.06 0 00-9.26 0l-1.5-2.6a.5.5 0 10-.87.5l1.48 2.56A8.46 8.46 0 003 15.8c0 .39.31.7.7.7h16.6c.39 0 .7-.31.7-.7a8.46 8.46 0 00-3.48-6.65zM9 13.75a1 1 0 110-2 1 1 0 010 2zm6 0a1 1 0 110-2 1 1 0 010 2z" />
  </svg>
);

export const AppleBadgeIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
    <path d="M16.37 12.64c-.02-2.22 1.81-3.29 1.9-3.34-1.04-1.52-2.65-1.73-3.22-1.75-1.35-.14-2.67.81-3.36.81-.7 0-1.76-.79-2.9-.77-1.48.02-2.86.87-3.62 2.2-1.56 2.7-.4 6.69 1.1 8.87.74 1.07 1.62 2.27 2.78 2.23 1.12-.04 1.55-.72 2.9-.72 1.35 0 1.74.72 2.91.7 1.21-.02 1.97-1.09 2.7-2.16.86-1.25 1.21-2.46 1.23-2.52-.03-.01-2.4-.92-2.42-3.55zM14.17 6.13c.61-.75 1.03-1.78.92-2.82-.88.04-1.97.59-2.6 1.33-.56.65-1.06 1.7-.93 2.71.99.08 2-.5 2.61-1.22z" />
  </svg>
);

const QrCodeGraphic: React.FC<{ value: string; size?: number }> = ({ value, size = 96 }) => {
  const hostRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host || !value) return;
    let active = true;

    void import('@zxing/browser')
      .then(({ BrowserQRCodeSvgWriter }) => {
        if (!active || !hostRef.current) return;
        const writer = new BrowserQRCodeSvgWriter();
        const svg = writer.write(value, size, size);
        if (!svg.hasAttribute('viewBox')) {
          svg.setAttribute('viewBox', `0 0 ${size} ${size}`);
        }
        svg.setAttribute('class', 'w-full h-full block');
        svg.setAttribute('fill', '#161615');
        svg.setAttribute('aria-hidden', 'true');
        hostRef.current.replaceChildren(svg);
      })
      .catch(() => {
        if (active && hostRef.current) {
          hostRef.current.replaceChildren();
        }
      });

    return () => {
      active = false;
    };
  }, [value, size]);

  return (
    <div
      ref={hostRef}
      style={{ width: size, height: size }}
      className="bg-white p-1.5 rounded-xl border border-[#E4E2DC] shrink-0 flex items-center justify-center overflow-hidden"
    />
  );
};

const InstallVisualGuide: React.FC<{
  platform: MobileTargetPlatform;
  activeStep: 0 | 1 | 2;
  copy: MobileDownloadCopy;
  displayHost: string;
  reducedMotion: boolean;
}> = ({ platform, activeStep, copy, displayHost, reducedMotion }) => {
  return (
    <div className="rounded-xl bg-[var(--pe-inset)] border border-[var(--pe-border)] p-3.5 overflow-hidden">
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={`${platform}-${activeStep}`}
          initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reducedMotion ? { opacity: 1 } : { opacity: 0, y: -4 }}
          transition={{ duration: reducedMotion ? 0 : 0.14, ease: EASE_OUT_EXPO }}
        >
          {platform === 'ios' ? (
            <>
              {activeStep === 0 && (
                <div className="rounded-lg bg-[var(--pe-surface)] border border-[var(--pe-border)] px-3 py-2 flex items-center justify-between text-[var(--pe-text-muted)]">
                  <ChevronLeft className="w-4 h-4 opacity-40" />
                  <ChevronRight className="w-4 h-4 opacity-40" />
                  <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[var(--pe-accent-teal)]/12 border border-[var(--pe-accent-teal)] text-[var(--pe-accent-teal)] font-semibold text-xs">
                    <Share className="w-3.5 h-3.5 shrink-0" />
                    <span>{copy.safariShareLabel}</span>
                  </div>
                  <div className="w-4 h-4 rounded-sm border border-current opacity-35" />
                </div>
              )}

              {activeStep === 1 && (
                <div className="rounded-lg bg-[var(--pe-surface)] border border-[var(--pe-accent-teal)] px-3.5 py-2.5 flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[var(--pe-text)] truncate">
                    {copy.safariAddHomeLabel}
                  </span>
                  <PlusSquare className="w-4 h-4 text-[var(--pe-accent-teal)] shrink-0" />
                </div>
              )}

              {activeStep === 2 && (
                <div className="rounded-lg bg-[var(--pe-surface)] border border-[var(--pe-border)] px-3.5 py-2 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <img
                      src="/apple-touch-icon.png"
                      alt=""
                      referrerPolicy="no-referrer"
                      className="w-6 h-6 rounded-md border border-[var(--pe-border)] shrink-0 object-cover"
                    />
                    <span className="text-xs font-semibold text-[var(--pe-text)] truncate">
                      {copy.modalTitle}
                    </span>
                  </div>
                  <span className="px-2.5 py-1 rounded-md bg-[var(--pe-accent-teal)] text-white dark:text-[#08120F] text-xs font-bold shrink-0">
                    {copy.safariAddConfirmLabel}
                  </span>
                </div>
              )}
            </>
          ) : (
            <>
              {activeStep === 0 && (
                <div className="rounded-lg bg-[var(--pe-surface)] border border-[var(--pe-accent-teal)] px-3 py-2 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <Smartphone className="w-3.5 h-3.5 text-[var(--pe-accent-teal)] shrink-0" />
                    <span className="text-xs font-semibold text-[var(--pe-text)] truncate">
                      {copy.chromeBrowserLabel}
                    </span>
                  </div>
                  <MoreVertical className="w-4 h-4 text-[var(--pe-text-muted)] opacity-45 shrink-0" />
                </div>
              )}

              {activeStep === 1 && (
                <div className="rounded-lg bg-[var(--pe-surface)] border border-[var(--pe-border)] px-3 py-2 flex items-center justify-between gap-2">
                  <span className="text-xs font-mono text-[var(--pe-text-muted)] truncate">
                    {displayHost}
                  </span>
                  <div className="flex items-center gap-1 px-2 py-1 rounded-md bg-[var(--pe-accent-teal)]/12 border border-[var(--pe-accent-teal)] text-[var(--pe-accent-teal)] text-xs font-semibold shrink-0">
                    <MoreVertical className="w-3.5 h-3.5 shrink-0" />
                    <span>{copy.chromeMenuLabel}</span>
                  </div>
                </div>
              )}

              {activeStep === 2 && (
                <div className="rounded-lg bg-[var(--pe-surface)] border border-[var(--pe-accent-teal)] px-3.5 py-2.5 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <Download className="w-4 h-4 text-[var(--pe-accent-teal)] shrink-0" />
                    <span className="text-xs font-semibold text-[var(--pe-text)] truncate">
                      {copy.chromeInstallLabel}
                    </span>
                  </div>
                  <Check className="w-4 h-4 text-[var(--pe-accent-teal)] shrink-0" />
                </div>
              )}
            </>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
};

export const MobileDownloadModal: React.FC<MobileDownloadModalProps> = ({
  open,
  initialPlatform,
  isInstallable,
  isInstalled,
  isIOS,
  isSafariOnIOS,
  onInstallAndroidNative,
  onClose,
}) => {
  const { accessibility, language } = useAppPreferences();
  const copy = getMobileDownloadCopy(language);

  const osReduced =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const reducedMotion = accessibility.reducedMotion || osReduced;

  const [activeTab, setActiveTab] = useState<MobileTargetPlatform>(initialPlatform);
  const [activeStep, setActiveStep] = useState<0 | 1 | 2>(0);
  const [installing, setInstalling] = useState(false);
  const [copied, setCopied] = useState(false);
  const [iconError, setIconError] = useState(false);
  const [showQrOnMobile, setShowQrOnMobile] = useState(false);
  const [forcePreviewQr, setForcePreviewQr] = useState(false);
  const [customPublicUrl, setCustomPublicUrl] = useState<string>(() => {
    if (typeof window === 'undefined') return '';
    try {
      return normalizeCustomPublicUrl(window.localStorage.getItem('kairos_public_app_url') || '') || '';
    } catch {
      return '';
    }
  });
  const [customUrlInput, setCustomUrlInput] = useState('');
  const [customUrlError, setCustomUrlError] = useState<string | null>(null);
  const [serverShareInfo, setServerShareInfo] = useState<{
    publicUrl: string | null;
    requiresGoogleAuth: boolean;
  } | null>(null);

  const isDesktopViewer = !isIOS && typeof navigator !== 'undefined' && !/android/i.test(navigator.userAgent);
  const currentOrigin = typeof window !== 'undefined' ? window.location.origin : '';
  const isPrivateCurrentOrigin = isPrivatePreviewOrigin(currentOrigin);
  const envPublicUrl = normalizeCustomPublicUrl(
    ((import.meta as { env?: Record<string, string | undefined> }).env?.VITE_PUBLIC_APP_URL) || ''
  );

  useEffect(() => {
    if (open) {
      setActiveTab(initialPlatform);
      setActiveStep(0);
      setCopied(false);
      setShowQrOnMobile(false);
      setForcePreviewQr(false);
      setCustomUrlError(null);
      setCustomUrlInput(customPublicUrl);
    }
  }, [open, initialPlatform, customPublicUrl]);

  useEffect(() => {
    if (!open || !isPrivateCurrentOrigin || envPublicUrl || customPublicUrl) return;
    const controller = new AbortController();
    fetch('/api/app-share-url', { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then((payload) => {
        if (!payload || controller.signal.aborted) return;
        setServerShareInfo({
          publicUrl: typeof payload.publicUrl === 'string' ? payload.publicUrl : null,
          requiresGoogleAuth: Boolean(payload.requiresGoogleAuth),
        });
      })
      .catch(() => {
        // ignore abort or offline error
      });
    return () => controller.abort();
  }, [open, isPrivateCurrentOrigin, envPublicUrl, customPublicUrl]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (typeof document === 'undefined') return null;

  const resolvedPublicUrl =
    customPublicUrl ||
    envPublicUrl ||
    serverShareInfo?.publicUrl ||
    (!isPrivateCurrentOrigin && currentOrigin ? currentOrigin : null);
  const shareUrl = resolvedPublicUrl || currentOrigin;
  const requiresGoogleAuth =
    !customPublicUrl && !envPublicUrl && Boolean(serverShareInfo?.requiresGoogleAuth);
  const canRenderPublicQr = Boolean(resolvedPublicUrl);

  const displayHost = (() => {
    try {
      return new URL(shareUrl).host || 'studio.kairos.app';
    } catch {
      return (typeof window !== 'undefined' && window.location.host) || 'studio.kairos.app';
    }
  })();
  const canNativeShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function';

  const handleApplyCustomPublicUrl = (e: React.FormEvent) => {
    e.preventDefault();
    const normalized = normalizeCustomPublicUrl(customUrlInput);
    if (!normalized) {
      setCustomUrlError(copy.invalidPublicUrlMsg);
      return;
    }
    setCustomUrlError(null);
    setCustomPublicUrl(normalized);
    setCustomUrlInput(normalized);
    try {
      window.localStorage.setItem('kairos_public_app_url', normalized);
    } catch {
      // ignore storage quota errors
    }
  };

  const handleResetCustomPublicUrl = () => {
    setCustomUrlError(null);
    setCustomPublicUrl('');
    setCustomUrlInput('');
    try {
      window.localStorage.removeItem('kairos_public_app_url');
    } catch {
      // ignore
    }
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // ignore clipboard restriction
    }
  };

  const handleShareToPhone = async () => {
    if (canNativeShare) {
      try {
        await navigator.share({
          title: 'Kairos Performance',
          text: copy.modalSubtitle,
          url: shareUrl,
        });
        return;
      } catch {
        // user cancelled share sheet
      }
    }
    await handleCopyLink();
  };

  const handleAndroidDirectInstall = async () => {
    setInstalling(true);
    try {
      const result = await onInstallAndroidNative();
      if (result === 'accepted') {
        onClose();
      }
    } finally {
      setInstalling(false);
    }
  };

  const handleSelectTab = (next: MobileTargetPlatform) => {
    setActiveTab(next);
    setActiveStep(0);
  };

  const stepsTitle = activeTab === 'android' ? copy.androidStepsTitle : copy.iphoneStepsTitle;
  const stepsList = activeTab === 'android' ? copy.androidSteps : copy.iphoneSteps;
  const optimizedTitle =
    activeTab === 'android' ? copy.androidOptimizedTitle : copy.iphoneOptimizedTitle;
  const optimizedItems =
    activeTab === 'android' ? copy.androidOptimizedItems : copy.iphoneOptimizedItems;

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          key="mobile-download-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: reducedMotion ? 0.08 : 0.14, ease: EASE_IN_FAST } }}
          transition={{ duration: reducedMotion ? 0.08 : 0.2, ease: EASE_OUT_EXPO }}
          className="fixed inset-0 z-[80] flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-xs pt-[max(0.75rem,env(safe-area-inset-top))] pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)] sm:p-4 sm:pt-[max(1rem,env(safe-area-inset-top))] sm:pb-[max(1rem,env(safe-area-inset-bottom))]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="mobile-download-title"
          onClick={onClose}
        >
          <motion.div
            key="mobile-download-sheet"
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 24, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              reducedMotion
                ? { opacity: 0, transition: { duration: 0.08 } }
                : { opacity: 0, y: 16, scale: 0.985, transition: { duration: 0.15, ease: EASE_IN_FAST } }
            }
            transition={{ duration: reducedMotion ? 0.08 : 0.24, ease: EASE_OUT_EXPO }}
            className="w-full max-w-full sm:max-w-lg max-h-[calc(100dvh-max(0.75rem,env(safe-area-inset-top)))] sm:max-h-[min(88dvh,760px)] flex flex-col overflow-hidden rounded-t-3xl sm:rounded-2xl bg-[var(--pe-surface)] border border-[var(--pe-border)] shadow-2xl will-change-transform"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header + OS Segmented Switcher */}
            <div className="shrink-0 px-5 sm:px-6 pt-3 sm:pt-5 pb-3.5 space-y-3.5 border-b border-[var(--pe-border)]">
              <div className="w-10 h-1.5 bg-[var(--pe-border-strong)] rounded-full mx-auto sm:hidden" />

              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3.5 min-w-0">
                  {!iconError ? (
                    <img
                      src="/apple-touch-icon.png"
                      alt="Kairos Performance"
                      referrerPolicy="no-referrer"
                      onError={() => setIconError(true)}
                      className="w-12 h-12 rounded-2xl border border-[var(--pe-border)] shadow-xs shrink-0 object-cover"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-2xl bg-[var(--pe-accent-teal)] text-white dark:text-[#08120F] flex items-center justify-center shrink-0 font-display font-bold text-lg">
                      K
                    </div>
                  )}

                  <div className="min-w-0">
                    <h3
                      id="mobile-download-title"
                      className="font-display text-lg font-bold text-[var(--pe-text)] leading-tight truncate"
                    >
                      {copy.modalTitle}
                    </h3>
                    <p className="text-xs text-[var(--pe-text-muted)] mt-0.5 leading-snug">
                      {copy.modalSubtitle}
                    </p>
                    <p className="text-[11px] font-mono text-[var(--pe-text-muted)] mt-1 truncate">
                      {copy.appMeta}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label={copy.closeBtn}
                  className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[var(--pe-text-muted)] hover:text-[var(--pe-text)] hover:bg-[var(--pe-control)] shrink-0 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Platform Tabs: Android | iPhone */}
              <div
                role="tablist"
                aria-label="Mobile platform"
                className="grid grid-cols-2 p-1 rounded-xl bg-[var(--pe-inset)] border border-[var(--pe-border)] gap-1"
              >
                {(
                  [
                    { id: 'android' as const, label: copy.androidTab, Icon: AndroidBadgeIcon },
                    { id: 'ios' as const, label: copy.iphoneTab, Icon: AppleBadgeIcon },
                  ] as const
                ).map(({ id, label, Icon }) => {
                  const selected = activeTab === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      onClick={() => handleSelectTab(id)}
                      className={`relative min-h-[44px] px-3 rounded-lg text-xs font-bold inline-flex items-center justify-center gap-2 transition-colors min-w-0 ${
                        selected
                          ? 'text-white dark:text-[#08120F]'
                          : 'text-[var(--pe-text-secondary)] hover:text-[var(--pe-text)]'
                      }`}
                    >
                      {selected && (
                        <motion.span
                          layoutId="mobile-dl-os-tab"
                          transition={SPRING_SNAPPY}
                          aria-hidden="true"
                          className="absolute inset-0 rounded-lg bg-[var(--pe-accent-teal)]"
                        />
                      )}
                      <Icon className="relative z-10 w-4 h-4 shrink-0" />
                      <span className="relative z-10 truncate">{label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-5 sm:px-6 py-4 space-y-5">
              {/* Installed Notice if running standalone */}
              {isInstalled && (
                <div className="flex items-center gap-2.5 text-xs font-semibold text-[var(--pe-accent-teal)] pb-1">
                  <Check className="w-4 h-4 shrink-0" />
                  <span>{copy.installedSuccess}</span>
                </div>
              )}

              {/* Android 1-Tap Native Install CTA when browser exposes beforeinstallprompt */}
              {activeTab === 'android' && isInstallable && !isInstalled && (
                <button
                  type="button"
                  disabled={installing}
                  onClick={handleAndroidDirectInstall}
                  className="w-full min-h-[48px] px-4 py-3 rounded-xl bg-[var(--pe-accent-teal)] text-white dark:text-[#08120F] text-sm font-bold inline-flex items-center justify-center gap-2 text-center hover:opacity-90 active:scale-[0.98] transition-all disabled:opacity-60"
                >
                  <Download className="w-4 h-4 shrink-0" />
                  <span>{installing ? copy.installing : copy.installNowAndroid}</span>
                </button>
              )}

              {/* iPhone Non-Safari Browser Notice */}
              {activeTab === 'ios' && isIOS && !isSafariOnIOS && (
                <div className="rounded-xl bg-[var(--pe-inset)] border border-[var(--pe-accent-amber)]/50 px-3.5 py-2.5 text-xs text-[var(--pe-accent-amber)] font-medium leading-relaxed">
                  {copy.iphoneOpenSafariWarn}
                </div>
              )}

              {/* Interactive Step-by-Step Guide + Live Visual Diagram */}
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-[var(--pe-text)] min-w-0">
                    <Smartphone className="w-4 h-4 text-[var(--pe-accent-teal)] shrink-0" />
                    <span className="truncate">{stepsTitle}</span>
                  </div>
                </div>

                <InstallVisualGuide
                  platform={activeTab}
                  activeStep={activeStep}
                  copy={copy}
                  displayHost={displayHost}
                  reducedMotion={reducedMotion}
                />

                <div className="space-y-1.5" role="list">
                  {stepsList.map((step, idx) => {
                    const stepIndex = idx as 0 | 1 | 2;
                    const active = activeStep === stepIndex;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setActiveStep(stepIndex)}
                        className={`w-full min-h-[48px] px-3.5 py-2.5 rounded-xl border text-left flex items-start gap-3 transition-colors duration-150 ${
                          active
                            ? 'bg-[var(--pe-inset)] border-[var(--pe-accent-teal)]/60 text-[var(--pe-text)]'
                            : 'bg-transparent border-transparent hover:bg-[var(--pe-inset)]/60 text-[var(--pe-text-secondary)]'
                        }`}
                      >
                        <span
                          className={`font-mono text-xs font-bold shrink-0 tabular-nums mt-0.5 ${
                            active ? 'text-[var(--pe-accent-teal)]' : 'text-[var(--pe-text-muted)]'
                          }`}
                        >
                          0{idx + 1}.
                        </span>
                        <span className="text-xs leading-relaxed flex-1">{step}</span>
                      </button>
                    );
                  })}
                </div>
                <p className="text-[11px] text-[var(--pe-text-muted)] px-1">{copy.interactiveHint}</p>
              </div>

              {/* Device Highlights separated cleanly by hairline */}
              <div className="pt-4 border-t border-[var(--pe-border)] space-y-2.5">
                <div className="text-xs font-bold text-[var(--pe-text)]">{optimizedTitle}</div>
                <ul className="space-y-2 text-xs text-[var(--pe-text-secondary)]">
                  {optimizedItems.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <Check className="w-3.5 h-3.5 text-[var(--pe-accent-teal)] shrink-0 mt-0.5" />
                      <span className="leading-relaxed">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Cross-Device QR Code (Automatically shown on Desktop, toggleable on Mobile) */}
              {(isDesktopViewer || showQrOnMobile) && shareUrl && (
                <div className="pt-4 border-t border-[var(--pe-border)] space-y-3">
                  {canRenderPublicQr || forcePreviewQr ? (
                    <div className="space-y-2.5">
                      <div className="flex items-center gap-4">
                        <QrCodeGraphic value={shareUrl} size={92} />
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="text-xs font-bold text-[var(--pe-text)]">
                            {copy.scanQrTitle}
                          </div>
                          <p className="text-xs text-[var(--pe-text-muted)] leading-relaxed">
                            {copy.scanQrDesc}
                          </p>
                          <p className="text-[11px] font-mono text-[var(--pe-accent-teal)] truncate">
                            {copy.qrTargetLabel} {displayHost}
                          </p>
                          {requiresGoogleAuth && (
                            <p className="text-[11px] text-[var(--pe-accent-amber)] leading-snug">
                              {copy.sharedAuthHint}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {customPublicUrl && (
                          <button
                            type="button"
                            onClick={handleResetCustomPublicUrl}
                            className="min-h-[36px] px-2.5 rounded-lg border border-[var(--pe-border)] bg-[var(--pe-inset)] hover:bg-[var(--pe-control)] text-[11px] font-semibold text-[var(--pe-text-secondary)] transition-colors"
                          >
                            {copy.resetPublicUrlBtn}
                          </button>
                        )}
                        {!canRenderPublicQr && forcePreviewQr && (
                          <button
                            type="button"
                            onClick={() => setForcePreviewQr(false)}
                            className="min-h-[36px] px-2.5 rounded-lg border border-[var(--pe-border)] bg-[var(--pe-inset)] hover:bg-[var(--pe-control)] text-[11px] font-semibold text-[var(--pe-text-secondary)] transition-colors"
                          >
                            {copy.hidePreviewQrBtn}
                          </button>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="rounded-xl bg-[var(--pe-inset)] border border-[var(--pe-accent-amber)]/45 p-3.5 space-y-3">
                      <div className="flex items-start gap-2.5">
                        <Lock className="w-4 h-4 text-[var(--pe-accent-amber)] shrink-0 mt-0.5" />
                        <div className="min-w-0 space-y-1">
                          <div className="text-xs font-bold text-[var(--pe-text)]">
                            {copy.privatePreviewQrTitle}
                          </div>
                          <p className="text-xs text-[var(--pe-text-muted)] leading-relaxed">
                            {copy.privatePreviewQrDesc}
                          </p>
                        </div>
                      </div>

                      <form onSubmit={handleApplyCustomPublicUrl} className="flex items-center gap-2">
                        <input
                          type="text"
                          inputMode="url"
                          value={customUrlInput}
                          onChange={(e) => {
                            setCustomUrlInput(e.target.value);
                            if (customUrlError) setCustomUrlError(null);
                          }}
                          placeholder={copy.publicUrlPlaceholder}
                          aria-label={copy.publicUrlPlaceholder}
                          className="flex-1 min-w-0 min-h-[44px] px-3 rounded-lg border text-xs font-mono"
                        />
                        <button
                          type="submit"
                          className="min-h-[44px] px-3.5 rounded-lg bg-[var(--pe-accent-teal)] text-white dark:text-[#08120F] text-xs font-bold shrink-0 whitespace-nowrap hover:opacity-90 transition-opacity"
                        >
                          {copy.applyPublicUrlBtn}
                        </button>
                      </form>

                      {customUrlError && (
                        <p className="text-[11px] font-medium text-[#DC2626] dark:text-[#F87171]">
                          {customUrlError}
                        </p>
                      )}

                      <button
                        type="button"
                        onClick={() => setForcePreviewQr(true)}
                        className="min-h-[40px] text-xs font-semibold text-[var(--pe-text-secondary)] hover:text-[var(--pe-text)] underline underline-offset-2 transition-colors"
                      >
                        {copy.showPreviewQrBtn}
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Thumb-Zone Pinned Action Footer */}
            <div className="shrink-0 px-5 sm:px-6 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))] sm:pb-5 border-t border-[var(--pe-border)] bg-[var(--pe-surface)] space-y-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="flex-1 min-w-[120px] min-h-[44px] px-3 rounded-xl border border-[var(--pe-border)] bg-[var(--pe-inset)] hover:bg-[var(--pe-control)] text-xs font-semibold text-[var(--pe-text)] inline-flex items-center justify-center gap-1.5 text-center transition-colors"
                >
                  {copied ? (
                    <Check className="w-3.5 h-3.5 text-[var(--pe-accent-teal)] shrink-0" />
                  ) : (
                    <Copy className="w-3.5 h-3.5 shrink-0" />
                  )}
                  <span className="truncate">{copied ? copy.copiedLinkBtn : copy.copyLinkBtn}</span>
                </button>

                <button
                  type="button"
                  onClick={handleShareToPhone}
                  className="flex-1 min-w-[120px] min-h-[44px] px-3 rounded-xl border border-[var(--pe-border)] bg-[var(--pe-inset)] hover:bg-[var(--pe-control)] text-xs font-semibold text-[var(--pe-text)] inline-flex items-center justify-center gap-1.5 text-center transition-colors"
                >
                  <Share2 className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{copy.shareToPhoneBtn}</span>
                </button>

                {!isDesktopViewer && (
                  <button
                    type="button"
                    onClick={() => setShowQrOnMobile((prev) => !prev)}
                    aria-expanded={showQrOnMobile}
                    className={`min-h-[44px] min-w-[44px] px-3 rounded-xl border text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors ${
                      showQrOnMobile
                        ? 'border-[var(--pe-accent-teal)] bg-[var(--pe-accent-teal)]/10 text-[var(--pe-accent-teal)]'
                        : 'border-[var(--pe-border)] bg-[var(--pe-inset)] hover:bg-[var(--pe-control)] text-[var(--pe-text)]'
                    }`}
                    aria-label={showQrOnMobile ? copy.hideQrBtn : copy.showQrBtn}
                  >
                    <QrCode className="w-4 h-4 shrink-0" />
                    <span className="truncate">{showQrOnMobile ? copy.hideQrBtn : copy.showQrBtn}</span>
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={onClose}
                className="w-full min-h-[46px] py-2.5 rounded-xl bg-[var(--pe-text)] text-[var(--pe-surface)] text-sm font-semibold active:scale-[0.98] transition-transform"
              >
                {copy.closeBtn}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
};
