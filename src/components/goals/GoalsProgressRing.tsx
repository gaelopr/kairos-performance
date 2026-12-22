import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  AlertCircle,
  CheckCircle2,
  RotateCcw,
  SlidersHorizontal,
  Target,
  X,
} from 'lucide-react';
import { useAppPreferences } from '../../contexts/AppPreferencesContext.tsx';
import {
  computeWeightedPillarScoreSummary,
  DEFAULT_PILLAR_SCORING_SETTINGS,
  normalizePillarScoringSettings,
  normalizeWeightsTo100,
  PILLAR_WEIGHT_PRESETS,
  type PillarWeightPresetId,
  type ThresholdStatus,
} from '../../lib/calculations/pillarScoring.ts';
import type {
  GoalItem,
  Pillar,
  PillarScoringSettings,
} from '../../types/domain.ts';
import { Panel } from '../ui/Primitives.tsx';
import { DURATION, EASE_OUT_EXPO, staggerDelay } from '../../lib/motion/presets.ts';

interface GoalsProgressRingProps {
  goals: GoalItem[];
  pillarScoring?: PillarScoringSettings | null;
  onSavePillarScoring?: (next: PillarScoringSettings) => Promise<void> | void;
  size?: number;
  strokeWidth?: number;
}

function formatStatusText(
  status: ThresholdStatus,
  deltaPct: number,
  gr: { statusMet: string; statusNear: string; statusBelow: string }
): {
  label: string;
  className: string;
  Icon: React.ComponentType<{ className?: string }>;
} {
  const gap = Math.max(1, Math.abs(Math.round(deltaPct)));
  if (status === 'met') {
    return {
      label: gr.statusMet,
      className: 'text-[#15803D] dark:text-[#34D399]',
      Icon: CheckCircle2,
    };
  }
  if (status === 'close') {
    return {
      label: gr.statusNear.replace('{gap}', String(gap)),
      className: 'text-[#B45309] dark:text-[#FBBF24]',
      Icon: Target,
    };
  }
  return {
    label: gr.statusBelow.replace('{gap}', String(gap)),
    className: 'text-[#DC2626] dark:text-[#F87171]',
    Icon: AlertCircle,
  };
}

export const GoalsProgressRing: React.FC<GoalsProgressRingProps> = ({
  goals,
  pillarScoring,
  onSavePillarScoring,
  size = 160,
  strokeWidth = 12,
}) => {
  const { t } = useAppPreferences();
  const gr = t.mentalGoalsReviews.goalsRing;

  const savedNormalized = useMemo(
    () => normalizePillarScoringSettings(pillarScoring),
    [pillarScoring]
  );

  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState<PillarScoringSettings>(savedNormalized);
  const [saving, setSaving] = useState(false);
  const [saveFeedback, setSaveFeedback] = useState<'saved' | 'error' | null>(null);

  useEffect(() => {
    if (!isEditing) {
      setDraft(savedNormalized);
    }
  }, [savedNormalized, isEditing]);

  const activeConfig = isEditing ? draft : savedNormalized;

  const corePillars = useMemo<
    Array<{
      id: Pillar;
      label: string;
      colorVar: string;
      textClass: string;
    }>
  >(
    () => [
      {
        id: 'economic',
        label: t.nav.economic,
        colorVar: 'var(--pe-accent-teal)',
        textClass: 'text-teal-deep dark:text-teal-muted',
      },
      {
        id: 'physical',
        label: t.nav.physical,
        colorVar: 'var(--pe-accent-blue)',
        textClass: 'text-[#2563EB] dark:text-[#60A5FA]',
      },
      {
        id: 'mental',
        label: t.nav.mental,
        colorVar: 'var(--pe-accent-amber)',
        textClass: 'text-[#B45309] dark:text-[#FBBF24]',
      },
    ],
    [t.nav.economic, t.nav.physical, t.nav.mental]
  );

  const summary = useMemo(
    () => computeWeightedPillarScoreSummary(goals, activeConfig),
    [goals, activeConfig]
  );

  const ratio = Math.min(1, Math.max(0, summary.weightedAggregatePct / 100));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - ratio);

  // Target threshold notch coordinates along the SVG ring perimeter (-90 deg is 12 o'clock)
  const thresholdAngleRad = ((summary.overallThresholdPct / 100) * 360 - 90) * (Math.PI / 180);
  const innerNotchR = radius - strokeWidth / 2 - 3;
  const outerNotchR = radius + strokeWidth / 2 + 3;
  const center = size / 2;
  const notchX1 = center + innerNotchR * Math.cos(thresholdAngleRad);
  const notchY1 = center + innerNotchR * Math.sin(thresholdAngleRad);
  const notchX2 = center + outerNotchR * Math.cos(thresholdAngleRad);
  const notchY2 = center + outerNotchR * Math.sin(thresholdAngleRad);

  const activeWord = summary.activeCount === 1 ? gr.activeGoalSingular : gr.activeGoalPlural;
  const overallBadge = formatStatusText(summary.overallStatus, summary.overallDeltaPct, gr);
  const OverallStatusIcon = overallBadge.Icon;

  const updateWeight = (pillar: Pillar, rawVal: number) => {
    const clamped = Number.isFinite(rawVal) ? Math.min(100, Math.max(0, Math.round(rawVal))) : 0;
    setDraft((prev) => ({
      ...prev,
      weights: {
        ...prev.weights,
        [pillar]: clamped,
      },
    }));
    setSaveFeedback(null);
  };

  const updateThreshold = (key: keyof PillarScoringSettings['thresholds'], rawVal: number) => {
    const clamped = Number.isFinite(rawVal) ? Math.min(100, Math.max(10, Math.round(rawVal))) : 75;
    setDraft((prev) => ({
      ...prev,
      thresholds: {
        ...prev.thresholds,
        [key]: clamped,
      },
    }));
    setSaveFeedback(null);
  };

  const applyPreset = (presetId: PillarWeightPresetId) => {
    const preset = PILLAR_WEIGHT_PRESETS[presetId];
    setDraft((prev) => ({
      ...prev,
      weights: { ...preset },
    }));
    setSaveFeedback(null);
  };

  const handleBalanceTo100 = () => {
    setDraft((prev) => ({
      ...prev,
      weights: normalizeWeightsTo100(prev.weights),
    }));
    setSaveFeedback(null);
  };

  const handleReset = () => {
    setDraft({
      weights: { ...DEFAULT_PILLAR_SCORING_SETTINGS.weights },
      thresholds: { ...DEFAULT_PILLAR_SCORING_SETTINGS.thresholds },
    });
    setSaveFeedback(null);
  };

  const handleCancel = () => {
    setDraft(savedNormalized);
    setSaveFeedback(null);
    setIsEditing(false);
  };

  const handleSave = async () => {
    if (!onSavePillarScoring) {
      setIsEditing(false);
      return;
    }
    setSaving(true);
    setSaveFeedback(null);
    try {
      const cleanWeights = normalizeWeightsTo100(draft.weights);
      const cleanConfig = normalizePillarScoringSettings({
        weights: cleanWeights,
        thresholds: draft.thresholds,
      });
      await onSavePillarScoring(cleanConfig);
      setDraft(cleanConfig);
      setSaveFeedback('saved');
      setIsEditing(false);
    } catch {
      setSaveFeedback('error');
    } finally {
      setSaving(false);
    }
  };

  const draftWeightSum = draft.weights.economic + draft.weights.physical + draft.weights.mental;
  const presetOptions: Array<{ id: PillarWeightPresetId; label: string }> = [
    { id: 'balanced', label: gr.presetBalanced },
    { id: 'economic_focus', label: gr.presetEconomic },
    { id: 'physical_focus', label: gr.presetPhysical },
    { id: 'mental_focus', label: gr.presetMental },
  ];

  return (
    <Panel className="p-5 sm:p-6">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
        <div className="md:col-span-4 flex flex-col items-center justify-center gap-2.5">
          <div
            className="relative inline-flex items-center justify-center shrink-0"
            style={{ width: size, height: size }}
            role="img"
            aria-label={gr.ariaSummary
              .replace('{pct}', String(summary.weightedAggregatePct))
              .replace('{count}', String(summary.activeCount))}
          >
            <svg width={size} height={size}>
              <circle
                cx={center}
                cy={center}
                r={radius}
                fill="none"
                stroke="var(--pe-track)"
                strokeWidth={strokeWidth}
              />
              <circle
                cx={center}
                cy={center}
                r={radius}
                fill="none"
                stroke="var(--pe-accent-teal)"
                strokeWidth={strokeWidth}
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
                transform={`rotate(-90 ${center} ${center})`}
                style={{ transition: 'stroke-dashoffset 480ms var(--pe-ease-out)' }}
              />
              {/* Target threshold notch along the ring perimeter */}
              <line
                x1={notchX1}
                y1={notchY1}
                x2={notchX2}
                y2={notchY2}
                stroke="var(--pe-text)"
                strokeWidth={2.5}
                strokeLinecap="round"
                opacity={0.75}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-3">
              <span className="font-display text-3xl font-bold text-[var(--pe-text)] tabular-nums leading-none">
                {summary.weightedAggregatePct}%
              </span>
              <span className="mt-1.5 text-[11px] font-medium text-[var(--pe-text-muted)] tabular-nums">
                {summary.activeCount} {activeWord}
              </span>
            </div>
          </div>

          <div className="text-center space-y-0.5">
            <div className="text-[11px] font-mono text-[var(--pe-text-muted)] tabular-nums">
              {gr.overallTargetTemplate.replace('{pct}', String(summary.overallThresholdPct))}
            </div>
            <div
              className={`inline-flex items-center justify-center gap-1 text-xs font-semibold tabular-nums ${overallBadge.className}`}
            >
              <OverallStatusIcon className="w-3.5 h-3.5 shrink-0" />
              <span>{overallBadge.label}</span>
            </div>
          </div>
        </div>

        <div className="md:col-span-8 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-3 border-b border-[var(--pe-border)]">
            <div className="min-w-0">
              <h2 className="font-display text-base sm:text-lg font-semibold tracking-tight text-[var(--pe-text)]">
                {gr.title}
              </h2>
              <p className="text-xs text-[var(--pe-text-muted)] mt-0.5">
                {gr.subtitleTemplate
                  .replace('{economic}', t.nav.economic)
                  .replace('{physical}', t.nav.physical)
                  .replace('{mental}', t.nav.mental)}
              </p>
              <div className="mt-1 font-mono text-[11px] text-[var(--pe-text-muted)] tabular-nums">
                {summary.activeCount} {gr.activeWord}
                {summary.activeIntegratedCount > 0
                  ? ` · ${summary.activeIntegratedCount} ${gr.integratedWord}`
                  : ''}
                {saveFeedback === 'saved' ? ` · ${gr.savedNotice}` : ''}
              </div>
            </div>

            {onSavePillarScoring && (
              <button
                type="button"
                onClick={() => {
                  if (isEditing) {
                    handleCancel();
                  } else {
                    setDraft(savedNormalized);
                    setSaveFeedback(null);
                    setIsEditing(true);
                  }
                }}
                aria-expanded={isEditing}
                className={`inline-flex items-center justify-center gap-1.5 min-h-[44px] sm:min-h-[40px] px-3.5 py-2 rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap shrink-0 self-start ${
                  isEditing
                    ? 'border-[var(--pe-border-strong)] bg-[var(--pe-inset)] text-[var(--pe-text)]'
                    : 'border-[var(--pe-border)] bg-[var(--pe-surface)] text-[var(--pe-text)] hover:bg-[var(--pe-inset)]'
                }`}
              >
                {isEditing ? (
                  <>
                    <X className="w-3.5 h-3.5 shrink-0" />
                    <span>{gr.closeCustomizeBtn}</span>
                  </>
                ) : (
                  <>
                    <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" />
                    <span>{gr.customizeBtn}</span>
                  </>
                )}
              </button>
            )}
          </div>

          <div className="space-y-3.5">
            {corePillars.map((pillar, pillarIdx) => {
              const p = summary.byPillar[pillar.id];
              const statusInfo = formatStatusText(p.status, p.deltaPct, gr);
              const StatusIcon = statusInfo.Icon;
              const clampedPct = Math.max(0, Math.min(100, p.avgPct));

              return (
                <div key={pillar.id} className="space-y-1.5">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 text-xs sm:text-sm">
                    <div className="flex items-baseline gap-2 min-w-0">
                      <span className={`font-semibold ${pillar.textClass}`}>{pillar.label}</span>
                      <span className="font-mono text-[11px] text-[var(--pe-text-muted)] tabular-nums">
                        · {gr.weightShareLabel.replace('{pct}', String(p.normalizedWeightPct))}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 font-mono text-xs tabular-nums text-[var(--pe-text-muted)]">
                      <span className="font-semibold text-[var(--pe-text)]">{p.avgPct}%</span>
                      <span aria-hidden="true">/</span>
                      <span>{gr.targetLabel.replace('{pct}', String(p.thresholdPct))}</span>
                      <span aria-hidden="true">·</span>
                      <span className={`inline-flex items-center gap-1 font-sans font-semibold ${statusInfo.className}`}>
                        <StatusIcon className="w-3 h-3 shrink-0" />
                        <span>{statusInfo.label}</span>
                      </span>
                      <span className="hidden sm:inline">
                        · {p.activeCount}{' '}
                        {p.activeCount === 1 ? gr.pillarActiveSingular : gr.pillarActivePlural}
                        {p.completedCount > 0
                          ? ` · ${p.completedCount} ${
                              p.completedCount === 1
                                ? gr.pillarCompletedSingular
                                : gr.pillarCompletedPlural
                            }`
                          : ''}
                      </span>
                    </div>
                  </div>

                  {/* Progress track with vertical Target Threshold Tick */}
                  <div className="relative w-full h-2 bg-[var(--pe-track)] rounded-full overflow-visible">
                    <div className="w-full h-full rounded-full overflow-hidden">
                      <motion.div
                        className="w-full h-full rounded-full origin-left"
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: clampedPct / 100 }}
                        transition={{
                          duration: DURATION.scene,
                          delay: staggerDelay(pillarIdx, 0.055, 3),
                          ease: EASE_OUT_EXPO,
                        }}
                        style={{ backgroundColor: pillar.colorVar }}
                      />
                    </div>
                    <div
                      aria-hidden="true"
                      title={gr.targetLabel.replace('{pct}', String(p.thresholdPct))}
                      className="absolute top-[-3px] bottom-[-3px] w-0.5 rounded-full bg-[var(--pe-text)]/70 pointer-events-none"
                      style={{ left: `calc(${p.thresholdPct}% - 1px)` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {isEditing && (
        <div className="mt-6 pt-5 border-t border-[var(--pe-border)] space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-sm sm:text-base font-semibold text-[var(--pe-text)]">
                {gr.editorTitle}
              </h3>
              <p className="text-xs text-[var(--pe-text-muted)] mt-0.5">{gr.editorSubtitle}</p>
            </div>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-[38px] px-3 py-1.5 rounded-lg border border-[var(--pe-border)] bg-[var(--pe-inset)] text-xs font-medium text-[var(--pe-text-secondary)] hover:text-[var(--pe-text)] whitespace-nowrap self-start sm:self-auto"
            >
              <RotateCcw className="w-3.5 h-3.5 shrink-0" />
              <span>{gr.resetBtn}</span>
            </button>
          </div>

          {/* Preset weight buttons */}
          <div className="space-y-2">
            <div className="text-xs font-medium text-[var(--pe-text-secondary)]">
              {gr.presetsLabel}
            </div>
            <div className="flex flex-wrap gap-2">
              {presetOptions.map((preset) => {
                const targetW = PILLAR_WEIGHT_PRESETS[preset.id];
                const isSelected =
                  draft.weights.economic === targetW.economic &&
                  draft.weights.physical === targetW.physical &&
                  draft.weights.mental === targetW.mental;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => applyPreset(preset.id)}
                    className={`min-h-[44px] sm:min-h-[36px] px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap ${
                      isSelected
                        ? 'bg-[#161615] text-white border-[#161615] dark:bg-teal-muted dark:text-navy dark:border-teal-muted'
                        : 'bg-[var(--pe-inset)] text-[var(--pe-text-secondary)] border-[var(--pe-border)] hover:text-[var(--pe-text)]'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Column 1: Pillar Weightings */}
            <div className="space-y-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[var(--pe-text)]">
                  {gr.weightsSectionLabel}
                </span>
                <div className="flex items-center gap-2 font-mono text-xs tabular-nums">
                  <span
                    className={
                      draftWeightSum === 100
                        ? 'font-semibold text-[#15803D] dark:text-[#34D399]'
                        : 'font-semibold text-[#B45309] dark:text-[#FBBF24]'
                    }
                  >
                    {gr.totalWeightLabel.replace('{total}', String(draftWeightSum))}
                  </span>
                  {draftWeightSum !== 100 && draftWeightSum > 0 && (
                    <button
                      type="button"
                      onClick={handleBalanceTo100}
                      className="min-h-[44px] sm:min-h-[28px] px-3 sm:px-2 py-1 rounded border border-[var(--pe-border)] bg-[var(--pe-inset)] text-[11px] font-sans font-semibold text-[var(--pe-text)] hover:bg-[var(--pe-control)]"
                    >
                      {gr.normalizeBtn}
                    </button>
                  )}
                </div>
              </div>

              <div className="space-y-3">
                {corePillars.map((pillar) => {
                  const val = draft.weights[pillar.id];
                  const normalizedShare = summary.byPillar[pillar.id].normalizedWeightPct;
                  return (
                    <div key={pillar.id} className="space-y-1">
                      <div className="flex items-center justify-between gap-3">
                        <label
                          htmlFor={`weight-${pillar.id}`}
                          className={`text-xs font-semibold ${pillar.textClass}`}
                        >
                          {pillar.label}
                          {draftWeightSum !== 100 && draftWeightSum > 0 && (
                            <span className="ml-1.5 font-mono font-normal text-[11px] text-[var(--pe-text-muted)] tabular-nums">
                              ({normalizedShare}%)
                            </span>
                          )}
                        </label>
                        <div className="flex items-center gap-1">
                          <input
                            type="number"
                            min={0}
                            max={100}
                            value={val}
                            onChange={(e) => updateWeight(pillar.id, Number(e.target.value))}
                            aria-label={`${pillar.label} ${gr.weightsSectionLabel}`}
                            className="w-16 min-h-[44px] sm:min-h-[32px] px-2 py-1 text-xs text-right border rounded-md font-mono tabular-nums"
                          />
                          <span className="text-xs font-mono text-[var(--pe-text-muted)]">%</span>
                        </div>
                      </div>
                      <input
                        id={`weight-${pillar.id}`}
                        type="range"
                        min={0}
                        max={100}
                        step={1}
                        value={val}
                        onChange={(e) => updateWeight(pillar.id, Number(e.target.value))}
                        className="w-full min-h-[44px] sm:min-h-[24px] py-2 sm:py-0 accent-[var(--pe-accent-teal)] cursor-pointer"
                      />
                    </div>
                  );
                })}
              </div>

              {draftWeightSum !== 100 && (
                <p className="text-[11px] text-[var(--pe-text-muted)]">
                  {gr.normalizedShareNote}
                </p>
              )}
            </div>

            {/* Column 2: Target Score Thresholds */}
            <div className="space-y-3.5">
              <div className="text-xs font-semibold text-[var(--pe-text)]">
                {gr.thresholdsSectionLabel}
              </div>

              <div className="space-y-3">
                {/* Overall composite target threshold */}
                <div className="space-y-1 pb-2 border-b border-[var(--pe-border)]">
                  <div className="flex items-center justify-between gap-3">
                    <label
                      htmlFor="threshold-overall"
                      className="text-xs font-semibold text-[var(--pe-text)]"
                    >
                      {gr.overallThresholdLabel}
                    </label>
                    <div className="flex items-center gap-1">
                      <input
                        type="number"
                        min={10}
                        max={100}
                        value={draft.thresholds.overall}
                        onChange={(e) => updateThreshold('overall', Number(e.target.value))}
                        aria-label={gr.overallThresholdLabel}
                        className="w-16 min-h-[44px] sm:min-h-[32px] px-2 py-1 text-xs text-right border rounded-md font-mono tabular-nums"
                      />
                      <span className="text-xs font-mono text-[var(--pe-text-muted)]">%</span>
                    </div>
                  </div>
                  <input
                    id="threshold-overall"
                    type="range"
                    min={10}
                    max={100}
                    step={5}
                    value={draft.thresholds.overall}
                    onChange={(e) => updateThreshold('overall', Number(e.target.value))}
                    className="w-full min-h-[44px] sm:min-h-[24px] py-2 sm:py-0 accent-[var(--pe-accent-teal)] cursor-pointer"
                  />
                </div>

                {/* Individual pillar thresholds */}
                {corePillars.map((pillar) => {
                  const val = draft.thresholds[pillar.id];
                  const thresholdTitle = gr.pillarThresholdLabel.replace('{pillar}', pillar.label);
                  return (
                    <div key={pillar.id} className="space-y-1">
                      <div className="flex items-center justify-between gap-3">
                        <label
                          htmlFor={`threshold-${pillar.id}`}
                          className={`text-xs font-semibold ${pillar.textClass}`}
                        >
                          {thresholdTitle}
                        </label>
                        <div className="flex items-center gap-1">
                          <input
                            type="number"
                            min={10}
                            max={100}
                            value={val}
                            onChange={(e) => updateThreshold(pillar.id, Number(e.target.value))}
                            aria-label={thresholdTitle}
                            className="w-16 min-h-[44px] sm:min-h-[32px] px-2 py-1 text-xs text-right border rounded-md font-mono tabular-nums"
                          />
                          <span className="text-xs font-mono text-[var(--pe-text-muted)]">%</span>
                        </div>
                      </div>
                      <input
                        id={`threshold-${pillar.id}`}
                        type="range"
                        min={10}
                        max={100}
                        step={5}
                        value={val}
                        onChange={(e) => updateThreshold(pillar.id, Number(e.target.value))}
                        className="w-full min-h-[44px] sm:min-h-[24px] py-2 sm:py-0 accent-[var(--pe-accent-teal)] cursor-pointer"
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {saveFeedback === 'error' && (
            <div className="text-xs text-[#DC2626] dark:text-[#F87171]">{gr.saveError}</div>
          )}

          <div className="flex flex-wrap items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={handleCancel}
              disabled={saving}
              className="min-h-[44px] sm:min-h-[40px] px-4 py-2 rounded-lg border border-[var(--pe-border)] bg-[var(--pe-inset)] text-xs font-medium text-[var(--pe-text-secondary)] hover:text-[var(--pe-text)] whitespace-nowrap"
            >
              {gr.cancelBtn}
            </button>
            <button
              type="button"
              onClick={() => void handleSave()}
              disabled={saving || draftWeightSum <= 0}
              className="min-h-[44px] sm:min-h-[40px] px-5 py-2 rounded-lg bg-[#161615] text-white hover:bg-[#2D2C2A] dark:bg-teal-muted dark:text-navy dark:hover:opacity-90 disabled:opacity-50 text-xs font-semibold whitespace-nowrap transition-colors"
            >
              {saving ? gr.savingBtn : gr.saveBtn}
            </button>
          </div>
        </div>
      )}
    </Panel>
  );
};
