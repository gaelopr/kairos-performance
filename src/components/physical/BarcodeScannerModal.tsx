import React, { useCallback, useEffect, useRef, useState } from 'react';
import type { IScannerControls } from '@zxing/browser';
import {
  Barcode,
  Camera,
  Check,
  Flashlight,
  Loader2,
  RefreshCw,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext.tsx';
import { useAppPreferences } from '../../contexts/AppPreferencesContext.tsx';
import { useConfetti } from '../../contexts/ConfettiContext.tsx';
import { apiRequest } from '../../lib/api.ts';
import { inferNutritionDetail } from '../../lib/nutrition/nutritionMetrics.ts';
import { todayIso } from '../../lib/utils/format.ts';
import type { BarcodeProductInfo, NutritionEntryItem } from '../../types/domain.ts';

interface BarcodeScannerModalProps {
  open: boolean;
  onClose: () => void;
  defaultDate?: string;
  defaultMealType?: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  onLogged?: (entry: NutritionEntryItem) => void;
}

const SAMPLE_BARCODES = [
  { code: '7501055300075', key: 'sampleWaterLabel' as const },
  { code: '3017620422003', key: 'sampleNutellaLabel' as const },
  { code: '5449000000996', key: 'sampleColaLabel' as const },
];

export const BarcodeScannerModal: React.FC<BarcodeScannerModalProps> = ({
  open,
  onClose,
  defaultDate,
  defaultMealType = 'lunch',
  onLogged,
}) => {
  const { setData, syncWorkspaceSilent } = useAuth();
  const { t, timezone } = useAppPreferences();
  const { celebrate } = useConfetti();
  const bc = t.physicalSuite.barcode;

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const controlsRef = useRef<IScannerControls | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const detectorRafRef = useRef<number | null>(null);
  const lastScannedRef = useRef<string>('');
  const scanSessionRef = useRef<number>(0);
  const closeTimerRef = useRef<number | null>(null);

  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraStatus, setCameraStatus] = useState<'idle' | 'starting' | 'scanning' | 'unavailable'>('idle');
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [torchSupported, setTorchSupported] = useState(false);
  const [torchOn, setTorchOn] = useState(false);

  const [manualCode, setManualCode] = useState('');
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [notFoundCode, setNotFoundCode] = useState<string | null>(null);
  const [product, setProduct] = useState<BarcodeProductInfo | null>(null);

  // Manual fallback form if a barcode is scanned/entered but absent from database
  const [fallbackName, setFallbackName] = useState('');
  const [fallbackCalories, setFallbackCalories] = useState('');
  const [fallbackProtein, setFallbackProtein] = useState('');

  const [grams, setGrams] = useState<number>(100);
  const [mealType, setMealType] = useState<'breakfast' | 'lunch' | 'dinner' | 'snack'>(defaultMealType);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const stopCamera = useCallback(() => {
    scanSessionRef.current += 1;
    if (detectorRafRef.current !== null) {
      cancelAnimationFrame(detectorRafRef.current);
      detectorRafRef.current = null;
    }
    if (controlsRef.current) {
      try {
        controlsRef.current.stop();
      } catch {
        // ignore stop errors
      }
      controlsRef.current = null;
    }
    if (streamRef.current) {
      for (const track of streamRef.current.getTracks()) {
        try {
          track.stop();
        } catch {
          // ignore
        }
      }
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setTorchSupported(false);
    setTorchOn(false);
    setCameraActive(false);
  }, []);

  const syncTorchCapability = useCallback(() => {
    const videoEl = videoRef.current;
    const stream = streamRef.current || (videoEl?.srcObject as MediaStream | null);
    const track = stream?.getVideoTracks?.()[0];
    if (!track || typeof track.getCapabilities !== 'function') {
      setTorchSupported(false);
      return;
    }
    try {
      const caps = track.getCapabilities() as MediaTrackCapabilities & { torch?: boolean };
      setTorchSupported(Boolean(caps?.torch));
    } catch {
      setTorchSupported(false);
    }
  }, []);

  const toggleTorch = async () => {
    const videoEl = videoRef.current;
    const stream = streamRef.current || (videoEl?.srcObject as MediaStream | null);
    const track = stream?.getVideoTracks?.()[0];
    if (!track) return;
    const next = !torchOn;
    try {
      await track.applyConstraints({
        advanced: [{ torch: next } as unknown as MediaTrackConstraintSet],
      });
      setTorchOn(next);
    } catch {
      setTorchSupported(false);
    }
  };

  const lookupBarcode = useCallback(
    async (rawCode: string) => {
      const cleaned = rawCode.replace(/\D+/g, '');
      if (cleaned.length < 8 || cleaned.length > 14) {
        setLookupError(bc.invalidCodeError);
        return;
      }

      setManualCode(cleaned);
      setLookupLoading(true);
      setLookupError(null);
      setNotFoundCode(null);
      setSavedNotice(null);
      setProduct(null);
      try {
        const res = await apiRequest<BarcodeProductInfo>(
          `/api/physical/nutrition/barcode/${encodeURIComponent(cleaned)}`
        );
        setProduct(res);
        setGrams(Math.max(10, res.servingGrams || 100));
        stopCamera();
      } catch (err: any) {
        stopCamera();
        setNotFoundCode(cleaned);
        setFallbackName('');
        setFallbackCalories('');
        setFallbackProtein('');
        setLookupError(err?.message || bc.notFoundError);
      } finally {
        setLookupLoading(false);
      }
    },
    [bc.invalidCodeError, bc.notFoundError, stopCamera]
  );

  const startCameraScanner = useCallback(
    async (lens: 'environment' | 'user' = facingMode) => {
      if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
        setCameraStatus('unavailable');
        setCameraError(bc.cameraUnavailable);
        return;
      }

      stopCamera();
      const sessionId = ++scanSessionRef.current;
      setCameraError(null);
      setCameraStatus('starting');
      lastScannedRef.current = '';

      const handleDetected = (code: string) => {
        const clean = code.replace(/\D+/g, '');
        if (clean.length < 8 || clean === lastScannedRef.current) return;
        lastScannedRef.current = clean;
        void lookupBarcode(clean);
      };

      try {
        const BarcodeDetectorCtor = (window as unknown as { BarcodeDetector?: any }).BarcodeDetector;
        if (BarcodeDetectorCtor) {
          const stream = await navigator.mediaDevices.getUserMedia({
            video: { facingMode: { ideal: lens } },
            audio: false,
          });
          if (sessionId !== scanSessionRef.current) {
            stream.getTracks().forEach((t) => t.stop());
            return;
          }
          streamRef.current = stream;
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
            await videoRef.current.play();
          }
          if (sessionId !== scanSessionRef.current) {
            stopCamera();
            return;
          }
          setCameraActive(true);
          setCameraStatus('scanning');
          syncTorchCapability();

          const detector = new BarcodeDetectorCtor({
            formats: ['ean_13', 'ean_8', 'upc_a', 'upc_e', 'code_128'],
          });

          const scanLoop = async () => {
            if (sessionId !== scanSessionRef.current || !videoRef.current || !streamRef.current) return;
            try {
              if (videoRef.current.readyState >= 2) {
                const codes = await detector.detect(videoRef.current);
                if (Array.isArray(codes) && codes.length > 0 && codes[0]?.rawValue) {
                  handleDetected(String(codes[0].rawValue));
                  return;
                }
              }
            } catch {
              // continue scanning
            }
            if (sessionId === scanSessionRef.current) {
              detectorRafRef.current = requestAnimationFrame(scanLoop);
            }
          };
          detectorRafRef.current = requestAnimationFrame(scanLoop);
          return;
        }

        // Cross-browser ZXing fallback (Safari / iOS WebView / Firefox)
        if (!videoRef.current) {
          setCameraStatus('unavailable');
          return;
        }
        setCameraActive(true);
        setCameraStatus('scanning');
        const { BrowserMultiFormatReader } = await import('@zxing/browser');
        if (sessionId !== scanSessionRef.current || !videoRef.current) {
          return;
        }
        const reader = new BrowserMultiFormatReader();
        const controls = await reader.decodeFromConstraints(
          { video: { facingMode: { ideal: lens } }, audio: false },
          videoRef.current,
          (result) => {
            if (result?.getText() && sessionId === scanSessionRef.current) {
              handleDetected(result.getText());
            }
          }
        );
        if (sessionId !== scanSessionRef.current) {
          controls.stop();
          return;
        }
        controlsRef.current = controls;
        syncTorchCapability();
      } catch {
        stopCamera();
        setCameraStatus('unavailable');
        setCameraError(bc.cameraDenied);
      }
    },
    [bc.cameraDenied, bc.cameraUnavailable, facingMode, lookupBarcode, stopCamera, syncTorchCapability]
  );

  useEffect(() => {
    setMealType(defaultMealType);
  }, [defaultMealType]);

  // Auto-open the mobile rear camera when modal opens
  useEffect(() => {
    if (open && !product && !notFoundCode) {
      void startCameraScanner(facingMode);
    }
    if (!open) {
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
        closeTimerRef.current = null;
      }
      stopCamera();
      setProduct(null);
      setNotFoundCode(null);
      setLookupError(null);
      setSavedNotice(null);
      setCameraError(null);
      setCameraStatus('idle');
    }
    return () => {
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
        closeTimerRef.current = null;
      }
      stopCamera();
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !saving) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, saving, onClose]);

  if (!open) return null;

  const scale = Math.max(0.05, grams / 100);
  const scaledCalories = product ? Math.round(product.caloriesPer100g * scale) : 0;
  const scaledProtein = product ? Math.round(product.proteinPer100g * scale * 10) / 10 : 0;
  const scaledCarbs = product ? Math.round(product.carbsPer100g * scale * 10) / 10 : 0;
  const scaledFat = product ? Math.round(product.fatPer100g * scale * 10) / 10 : 0;
  const scaledFiber = product ? Math.round(product.fiberPer100g * scale * 10) / 10 : 0;

  const handleSaveEntry = async () => {
    if (!product || saving) return;
    setSaving(true);
    setLookupError(null);
    try {
      const displayName = product.brand
        ? `${product.productName} (${product.brand} · ${grams}g)`
        : `${product.productName} (${grams}g)`;

      const detail = inferNutritionDetail({
        foodName: product.productName,
        category: 'packaged',
        baseGrams: product.servingGrams || 100,
        servingLabel: `${grams}g`,
        calories: scaledCalories,
        proteinG: scaledProtein,
        carbsG: scaledCarbs,
        fatG: scaledFat,
        fiberG: scaledFiber,
      });

      const created = await apiRequest<NutritionEntryItem>('/api/physical/nutrition', {
        method: 'POST',
        body: JSON.stringify({
          loggedOn: defaultDate || todayIso(timezone),
          mealType,
          foodName: displayName.slice(0, 155),
          calories: scaledCalories,
          proteinG: scaledProtein,
          carbsG: scaledCarbs,
          fatG: scaledFat,
          fiberG: scaledFiber,
          waterMl: 0,
          notes: `Barcode: ${product.barcode}`,
          nutritionDetail: detail,
        }),
      });

      setData((prev) =>
        prev
          ? {
              ...prev,
              nutritionEntries: [created, ...prev.nutritionEntries],
            }
          : prev
      );
      void syncWorkspaceSilent();
      onLogged?.(created);
      celebrate({ xp: 10, sound: 'xp' });
      setSavedNotice(bc.foodLoggedNotice);
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
      }
      closeTimerRef.current = window.setTimeout(() => {
        closeTimerRef.current = null;
        onClose();
      }, 650);
    } catch (err: any) {
      setLookupError(err?.message || bc.saveEntryError);
    } finally {
      setSaving(false);
    }
  };

  const handleSaveFallbackBarcode = async (e: React.FormEvent) => {
    e.preventDefault();
    const kcal = Math.max(0, Math.round(Number(fallbackCalories) || 0));
    if (!fallbackName.trim() || kcal <= 0 || saving) return;
    setSaving(true);
    setLookupError(null);
    try {
      const prot = Math.max(0, Number(fallbackProtein) || 0);
      const created = await apiRequest<NutritionEntryItem>('/api/physical/nutrition', {
        method: 'POST',
        body: JSON.stringify({
          loggedOn: defaultDate || todayIso(timezone),
          mealType,
          foodName: fallbackName.trim().slice(0, 155),
          calories: kcal,
          proteinG: prot,
          carbsG: 0,
          fatG: 0,
          fiberG: 0,
          waterMl: 0,
          notes: `Barcode: ${notFoundCode || manualCode}`,
          nutritionDetail: inferNutritionDetail({
            foodName: fallbackName.trim(),
            category: 'packaged',
            baseGrams: 100,
            servingLabel: '1 serving',
            calories: kcal,
            proteinG: prot,
            carbsG: 0,
            fatG: 0,
            fiberG: 0,
          }),
        }),
      });
      setData((prev) =>
        prev ? { ...prev, nutritionEntries: [created, ...prev.nutritionEntries] } : prev
      );
      void syncWorkspaceSilent();
      onLogged?.(created);
      celebrate({ xp: 10, sound: 'xp' });
      setSavedNotice(bc.productSavedNotice);
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
      }
      closeTimerRef.current = window.setTimeout(() => {
        closeTimerRef.current = null;
        onClose();
      }, 650);
    } catch (err: any) {
      setLookupError(err?.message || bc.saveEntryError);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[60] bg-black/70 backdrop-blur-xs flex items-end sm:items-center justify-center pt-[max(0.75rem,env(safe-area-inset-top))] pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)] sm:p-4 sm:pt-[max(1rem,env(safe-area-inset-top))] sm:pb-[max(1rem,env(safe-area-inset-bottom))]"
      role="dialog"
      aria-modal="true"
      aria-label={bc.modalAria}
      onClick={(e) => {
        if (e.target === e.currentTarget && !saving) onClose();
      }}
    >
      <div className="w-full sm:max-w-lg bg-white dark:bg-[#18181B] rounded-t-3xl sm:rounded-2xl border border-[#E4E2DC] dark:border-[#27272A] max-h-[92dvh] flex flex-col overflow-hidden pb-[env(safe-area-inset-bottom)]">
        <div className="sm:hidden pt-3 pb-1 flex justify-center">
          <div className="w-10 h-1.5 rounded-full bg-[#D4D2CA] dark:bg-[#3F3F46]" />
        </div>

        <div className="px-5 py-3.5 border-b border-[#E4E2DC] dark:border-[#27272A] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <Barcode className="w-5 h-5 text-teal-deep dark:text-teal-muted shrink-0" />
            <div className="min-w-0">
              <h3 className="font-display text-base font-semibold text-[#161615] dark:text-ivory truncate">
                {bc.title}
              </h3>
              <p className="text-xs text-[#6F6F6A] dark:text-gray-soft truncate">
                {bc.subtitle}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[#6F6F6A] hover:text-[#161615] hover:bg-[#F2F0EB] dark:text-gray-soft dark:hover:text-ivory dark:hover:bg-[#27272A]"
            aria-label={bc.closeAria}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-4 flex-1">
          {!product && (
            <div className="space-y-3">
              <div className="relative rounded-2xl overflow-hidden border border-[#E4E2DC] dark:border-[#27272A] bg-navy min-h-[200px] flex items-center justify-center">
                <video
                  ref={videoRef}
                  muted
                  playsInline
                  className={`w-full h-56 object-cover ${cameraActive ? 'block' : 'hidden'}`}
                />
                {cameraActive && (
                  <>
                    <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                      <div className="w-60 h-28 rounded-xl border-2 border-teal-muted bg-teal-muted/5" />
                      <span className="mt-2 px-2.5 py-1 rounded bg-black/70 text-[11px] font-medium text-white">
                        {bc.alignHint}
                      </span>
                    </div>

                    <div className="absolute top-2.5 right-2.5 flex items-center gap-1.5">
                      {torchSupported && (
                        <button
                          type="button"
                          onClick={() => void toggleTorch()}
                          aria-label={bc.flashlightAria}
                          className={`min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg ${
                            torchOn ? 'bg-[#FBBF24] text-navy' : 'bg-black/75 text-white'
                          }`}
                        >
                          <Flashlight className="w-4 h-4" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          const next = facingMode === 'environment' ? 'user' : 'environment';
                          setFacingMode(next);
                          void startCameraScanner(next);
                        }}
                        aria-label={bc.switchCameraAria}
                        className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg bg-black/75 text-white"
                      >
                        <RefreshCw className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={stopCamera}
                        className="min-h-[44px] px-3.5 py-1 rounded-lg bg-black/75 text-white text-xs font-medium"
                      >
                        {bc.stopBtn}
                      </button>
                    </div>
                  </>
                )}

                {!cameraActive && (
                  <div className="p-5 text-center space-y-3">
                    <Camera className="w-8 h-8 text-teal-muted mx-auto" />
                    <p className="text-xs text-graphite max-w-xs mx-auto">
                      {bc.cameraIdleHint}
                    </p>
                    <button
                      type="button"
                      onClick={() => void startCameraScanner(facingMode)}
                      disabled={cameraStatus === 'starting'}
                      className="min-h-[44px] px-4 py-2 rounded-xl bg-teal-deep text-white hover:bg-[#0A624C] dark:bg-teal-muted dark:text-navy text-xs font-semibold inline-flex items-center gap-2"
                    >
                      {cameraStatus === 'starting' ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Camera className="w-4 h-4" />
                      )}
                      <span>{bc.openCameraBtn}</span>
                    </button>
                  </div>
                )}
              </div>

              {cameraError && (
                <div className="p-3 rounded-xl border border-[#B45309]/40 bg-amber-50 text-[#92400E] dark:border-[#FBBF24]/40 dark:bg-[#261F13] dark:text-[#FBBF24] text-xs">
                  {cameraError}
                </div>
              )}

              {/* Manual Barcode Lookup */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void lookupBarcode(manualCode);
                }}
                className="flex gap-2"
              >
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-[#6F6F6A] dark:text-gray-soft absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    inputMode="numeric"
                    value={manualCode}
                    onChange={(e) => setManualCode(e.target.value.replace(/\D+/g, '').slice(0, 14))}
                    placeholder={bc.manualPlaceholder}
                    className="w-full min-h-[44px] pl-10 pr-3 py-2 text-sm font-mono border border-[#E4E2DC] dark:border-[#27272A] bg-[#F8F7F4] dark:bg-navy rounded-xl tabular-nums"
                  />
                </div>
                <button
                  type="submit"
                  disabled={lookupLoading || manualCode.length < 8}
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-[#161615] text-white dark:bg-ivory dark:text-navy text-xs font-semibold disabled:opacity-50 whitespace-nowrap"
                >
                  {lookupLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : bc.lookupBtn}
                </button>
              </form>

              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] text-[#6F6F6A] dark:text-gray-soft">
                  {bc.tryCodeLabel}
                </span>
                {SAMPLE_BARCODES.map((sample) => (
                  <button
                    key={sample.code}
                    type="button"
                    onClick={() => void lookupBarcode(sample.code)}
                    className="min-h-[44px] sm:min-h-[36px] px-2.5 py-1 rounded-lg border border-[#E4E2DC] dark:border-[#27272A] bg-[#F8F7F4] dark:bg-navy text-[11px] font-mono text-[#454542] dark:text-graphite hover:border-teal-deep"
                  >
                    {bc[sample.key]}
                  </button>
                ))}
              </div>
            </div>
          )}

          {lookupError && (
            <div className="p-3 rounded-xl border border-[#B45309]/40 bg-amber-50 text-[#92400E] dark:border-[#FBBF24]/40 dark:bg-[#261F13] dark:text-[#FBBF24] text-xs">
              {lookupError}
            </div>
          )}

          {/* Fallback Quick Add if barcode was scanned/typed but not in OpenFoodFacts */}
          {notFoundCode && !product && (
            <form
              onSubmit={handleSaveFallbackBarcode}
              className="p-4 rounded-xl border border-[#E4E2DC] dark:border-[#27272A] bg-[#F8F7F4] dark:bg-navy space-y-3"
            >
              <div className="text-xs font-semibold text-[#161615] dark:text-ivory">
                {`${bc.quickLogTitlePrefix}${notFoundCode}`}
              </div>
              <input
                type="text"
                value={fallbackName}
                onChange={(e) => setFallbackName(e.target.value)}
                placeholder={bc.productNamePlaceholder}
                className="w-full min-h-[44px] px-3 py-2 text-sm border border-[#E4E2DC] dark:border-[#27272A] rounded-xl"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  inputMode="numeric"
                  min={1}
                  value={fallbackCalories}
                  onChange={(e) => setFallbackCalories(e.target.value)}
                  placeholder="kcal"
                  className="min-h-[44px] px-3 py-2 text-sm font-mono border border-[#E4E2DC] dark:border-[#27272A] rounded-xl tabular-nums"
                />
                <input
                  type="number"
                  inputMode="decimal"
                  min={0}
                  value={fallbackProtein}
                  onChange={(e) => setFallbackProtein(e.target.value)}
                  placeholder={bc.proteinPlaceholder}
                  className="min-h-[44px] px-3 py-2 text-sm font-mono border border-[#E4E2DC] dark:border-[#27272A] rounded-xl tabular-nums"
                />
              </div>
              <button
                type="submit"
                disabled={saving || !fallbackName.trim() || !fallbackCalories}
                className="w-full min-h-[44px] px-4 py-2 rounded-xl bg-teal-deep text-white dark:bg-teal-muted dark:text-navy text-xs font-semibold disabled:opacity-50"
              >
                {bc.saveToDiaryBtn}
              </button>
            </form>
          )}

          {/* Product Preview & Portion Adjuster */}
          {product && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl border border-[#E4E2DC] dark:border-[#27272A] bg-[#F8F7F4] dark:bg-navy flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  {product.imageUrl && (
                    <img
                      src={product.imageUrl}
                      alt={product.productName}
                      referrerPolicy="no-referrer"
                      className="w-12 h-12 rounded-lg object-cover border border-[#E4E2DC] dark:border-[#27272A] shrink-0 bg-white"
                    />
                  )}
                  <div className="min-w-0 space-y-0.5">
                    <div className="text-sm font-semibold text-[#161615] dark:text-ivory truncate">
                      {product.productName}
                    </div>
                    <div className="text-xs text-[#6F6F6A] dark:text-gray-soft font-mono tabular-nums truncate">
                      {product.brand ? `${product.brand} · ` : ''}#{product.barcode} · {product.servingLabel}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setProduct(null);
                    setNotFoundCode(null);
                    setLookupError(null);
                    void startCameraScanner(facingMode);
                  }}
                  className="min-h-[44px] sm:min-h-[38px] px-3 py-1 rounded-lg border border-[#E4E2DC] dark:border-[#27272A] text-xs font-medium text-[#454542] dark:text-graphite shrink-0"
                >
                  {bc.scanNextBtn}
                </button>
              </div>

              <div className="grid grid-cols-4 gap-2 text-center">
                <div className="p-2.5 rounded-xl border border-[#E4E2DC] dark:border-[#27272A] bg-white dark:bg-[#141417]">
                  <div className="text-[11px] text-[#6F6F6A] dark:text-gray-soft">kcal</div>
                  <div className="font-mono text-base font-bold text-[#161615] dark:text-ivory tabular-nums">
                    {scaledCalories}
                  </div>
                </div>
                <div className="p-2.5 rounded-xl border border-[#E4E2DC] dark:border-[#27272A] bg-white dark:bg-[#141417]">
                  <div className="text-[11px] text-[#6F6F6A] dark:text-gray-soft">
                    {bc.protShort}
                  </div>
                  <div className="font-mono text-base font-bold text-teal-deep dark:text-teal-muted tabular-nums">
                    {scaledProtein}g
                  </div>
                </div>
                <div className="p-2.5 rounded-xl border border-[#E4E2DC] dark:border-[#27272A] bg-white dark:bg-[#141417]">
                  <div className="text-[11px] text-[#6F6F6A] dark:text-gray-soft">
                    {bc.carbsShort}
                  </div>
                  <div className="font-mono text-base font-bold text-[#161615] dark:text-ivory tabular-nums">
                    {scaledCarbs}g
                  </div>
                </div>
                <div className="p-2.5 rounded-xl border border-[#E4E2DC] dark:border-[#27272A] bg-white dark:bg-[#141417]">
                  <div className="text-[11px] text-[#6F6F6A] dark:text-gray-soft">
                    {bc.fatShort}
                  </div>
                  <div className="font-mono text-base font-bold text-[#161615] dark:text-ivory tabular-nums">
                    {scaledFat}g
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="block">
                  <span className="text-xs font-medium text-[#6F6F6A] dark:text-gray-soft">
                    {bc.amountConsumedLabel}
                  </span>
                  <div className="mt-1 flex items-center gap-2">
                    <input
                      type="number"
                      min={5}
                      max={3000}
                      value={grams}
                      onChange={(e) => setGrams(Math.max(1, Number(e.target.value) || 0))}
                      className="w-24 min-h-[44px] px-3 py-2 text-sm font-mono border border-[#E4E2DC] dark:border-[#27272A] rounded-xl tabular-nums"
                    />
                    <div className="flex gap-1 flex-wrap">
                      {[0.5, 1, 2].map((mult) => {
                        const targetG = Math.max(10, Math.round((product.servingGrams || 100) * mult));
                        return (
                          <button
                            key={mult}
                            type="button"
                            onClick={() => setGrams(targetG)}
                            className={`min-h-[44px] sm:min-h-[38px] px-2.5 py-1 rounded-lg border text-xs font-mono tabular-nums ${
                              grams === targetG
                                ? 'bg-teal-deep text-white border-teal-deep dark:bg-teal-muted dark:text-navy'
                                : 'bg-[#F8F7F4] text-[#454542] border-[#E4E2DC] dark:bg-navy dark:text-graphite dark:border-[#27272A]'
                            }`}
                          >
                            {mult}× ({targetG}g)
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </label>

                <label className="block">
                  <span className="text-xs font-medium text-[#6F6F6A] dark:text-gray-soft">
                    {bc.mealSlotLabel}
                  </span>
                  <select
                    value={mealType}
                    onChange={(e) => setMealType(e.target.value as 'breakfast' | 'lunch' | 'dinner' | 'snack')}
                    className="mt-1 w-full min-h-[44px] px-3 py-2 text-sm border border-[#E4E2DC] dark:border-[#27272A] rounded-xl"
                  >
                    <option value="breakfast">{t.physical.breakfast}</option>
                    <option value="lunch">{t.physical.lunch}</option>
                    <option value="dinner">{t.physical.dinner}</option>
                    <option value="snack">{t.physical.snack}</option>
                  </select>
                </label>
              </div>

              {savedNotice && (
                <div className="p-3 rounded-xl border border-teal-deep/40 bg-[#E8F5F0] text-teal-deep dark:border-teal-muted/40 dark:bg-[#132622] dark:text-teal-muted text-xs font-semibold flex items-center gap-2">
                  <Check className="w-4 h-4 shrink-0" />
                  <span>{savedNotice}</span>
                </div>
              )}

              <button
                type="button"
                disabled={saving}
                onClick={handleSaveEntry}
                className="w-full min-h-[48px] px-4 py-2.5 rounded-xl bg-teal-deep text-white hover:bg-[#0A624C] dark:bg-teal-muted dark:text-navy dark:hover:bg-[#25AA82] text-sm font-semibold inline-flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                <span>{`${bc.saveWord} ${scaledCalories} kcal`}</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
