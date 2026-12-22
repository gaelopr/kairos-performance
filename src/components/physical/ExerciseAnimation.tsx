import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Gauge, Pause, Play, TrendingUp, Trophy, X } from 'lucide-react';
import type { AppLanguage } from '../../types/domain.ts';
import { createSheetVariants, DURATION, EASE_IN_FAST, EASE_OUT_EXPO } from '../../lib/motion/presets.ts';
import {
  type ExerciseMotionKey,
  getLocalizedEquipmentLabel,
  getLocalizedMuscleGroupLabel,
  type MuscleEngagement,
  type MuscleZoneId,
  resolveExerciseDesignInfo,
} from '../../lib/workout/exerciseCatalog.ts';
import type { ProgressiveOverloadSuggestion } from '../../lib/workout/progressiveOverload.ts';

interface ExerciseAnimationProps {
  exerciseName: string;
  muscleGroup: string;
  equipment?: string;
  language?: AppLanguage;
  size?: 'sm' | 'md' | 'lg';
  paused?: boolean;
  speed?: number;
  className?: string;
}

const BODY = 'var(--pe-text-secondary)';
const HEAD = 'var(--pe-text)';
const ACCENT = 'var(--pe-accent-teal)';
const WARM = 'var(--pe-accent-amber)';
const GEAR = 'var(--pe-border-strong)';
const EASE_TEMPO = 'cubic-bezier(0.45, 0.05, 0.55, 0.95)';

const ROM_PHASE_LABELS: Record<
  AppLanguage,
  { title: string; start: string; peak: string; tempo: string; slowCue: string; overloadHint: string }
> = {
  es: {
    title: 'Rango de movimiento',
    start: 'Inicio / Extensión',
    peak: 'Pico / Contracción',
    tempo: 'Tempo 2-1-2',
    slowCue: 'Velocidad',
    overloadHint: 'Próxima sesión sugerida',
  },
  en: {
    title: 'Range of motion',
    start: 'Start / Stretch',
    peak: 'Peak / Lockout',
    tempo: '2-1-2 Tempo',
    slowCue: 'Speed',
    overloadHint: 'Next session target',
  },
  pt: {
    title: 'Amplitude de movimento',
    start: 'Início / Alongamento',
    peak: 'Pico / Contração',
    tempo: 'Tempo 2-1-2',
    slowCue: 'Velocidade',
    overloadHint: 'Meta próxima sessão',
  },
  fr: {
    title: 'Amplitude du mouvement',
    start: 'Départ / Étirement',
    peak: 'Pic / Contraction',
    tempo: 'Tempo 2-1-2',
    slowCue: 'Vitesse',
    overloadHint: 'Objectif prochaine séance',
  },
  de: {
    title: 'Bewegungsumfang',
    start: 'Start / Dehnung',
    peak: 'Spitze / Kontraktion',
    tempo: '2-1-2 Tempo',
    slowCue: 'Tempo',
    overloadHint: 'Nächstes Ziel',
  },
  it: {
    title: 'Ampiezza di movimento',
    start: 'Inizio / Allungamento',
    peak: 'Picco / Contrazione',
    tempo: 'Tempo 2-1-2',
    slowCue: 'Velocità',
    overloadHint: 'Prossimo obiettivo',
  },
};

function JointPivot({ cx, cy }: { cx: number; cy: number }) {
  return <circle cx={cx} cy={cy} r="1.9" fill={HEAD} fillOpacity="0.65" />;
}

function RomEndpoint({ cx, cy }: { cx: number; cy: number }) {
  return (
    <circle
      cx={cx}
      cy={cy}
      r="2.1"
      fill="none"
      stroke={ACCENT}
      strokeOpacity="0.58"
      strokeWidth="1.2"
    />
  );
}

function renderMotionSvg(motionKey: ExerciseMotionKey) {
  switch (motionKey) {
    case 'bench-press':
    case 'incline-press': {
      const inclined = motionKey === 'incline-press';
      return (
        <g>
          {/* Bench Frame */}
          <rect x="20" y="77" width="80" height="5" rx="2.5" fill={GEAR} />
          <rect x="30" y="82" width="5" height="14" rx="2" fill={GEAR} />
          <rect x="84" y="82" width="5" height="14" rx="2" fill={GEAR} />

          <g transform={inclined ? 'rotate(-20 56 75)' : undefined}>
            {/* Vertical Bar ROM Guide */}
            <line
              x1="44"
              y1="29"
              x2="44"
              y2="56"
              stroke={ACCENT}
              strokeOpacity="0.45"
              strokeWidth="1.2"
              strokeDasharray="3 2.5"
            />
            <RomEndpoint cx={44} cy={29} />
            <RomEndpoint cx={44} cy={56} />

            {/* Supine Athlete */}
            <circle cx="30" cy="64" r="6.8" fill={HEAD} />
            <rect x="38" y="61" width="38" height="11" rx="5.5" fill={BODY} />
            {/* Target Pectoral Highlight */}
            <ellipse
              cx="49"
              cy="61.5"
              rx="8.5"
              ry="4"
              fill={ACCENT}
              style={{ animation: `ex-muscle-pulse 2.2s ${EASE_TEMPO} infinite` }}
            />
            <path
              d="M75 67 L90 73 L93 93"
              stroke={BODY}
              strokeWidth="5.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />

            {/* Articulated Side-Profile Arm (Shoulder 48,65 -> Elbow 48,48 -> Wrist/Bar 48,30) */}
            <g
              style={{
                transformOrigin: '48px 65px',
                animation: `ex-bench-upper-l 2.2s ${EASE_TEMPO} infinite`,
              }}
            >
              <line x1="48" y1="65" x2="48" y2="48" stroke={BODY} strokeWidth="5.2" strokeLinecap="round" />
              <JointPivot cx={48} cy={65} />
              <g
                style={{
                  transformOrigin: '48px 48px',
                  animation: `ex-bench-forearm-l 2.2s ${EASE_TEMPO} infinite`,
                }}
              >
                <line x1="48" y1="48" x2="48" y2="30" stroke={BODY} strokeWidth="4.8" strokeLinecap="round" />
                <JointPivot cx={48} cy={48} />
                {/* Barbell Plate Locked to Hand */}
                <circle cx="48" cy="30" r="8" fill={ACCENT} fillOpacity="0.24" stroke={ACCENT} strokeWidth="2.4" />
                <circle cx="48" cy="30" r="2.6" fill={HEAD} />
              </g>
            </g>
          </g>
        </g>
      );
    }

    case 'chest-fly':
      return (
        <g>
          <rect x="26" y="79" width="68" height="5" rx="2.5" fill={GEAR} />
          <circle cx="60" cy="28" r="7.5" fill={HEAD} />
          <rect x="49" y="38" width="22" height="36" rx="7" fill={BODY} />
          <ellipse
            cx="60"
            cy="49"
            rx="9.5"
            ry="5.5"
            fill={ACCENT}
            style={{ animation: `ex-muscle-pulse 2.3s ${EASE_TEMPO} infinite` }}
          />
          {/* Curved Abduction ROM Arcs */}
          <path
            d="M20 56 A30 30 0 0 1 46 20"
            fill="none"
            stroke={ACCENT}
            strokeOpacity="0.45"
            strokeWidth="1.2"
            strokeDasharray="3 2.5"
          />
          <path
            d="M100 56 A30 30 0 0 0 74 20"
            fill="none"
            stroke={ACCENT}
            strokeOpacity="0.45"
            strokeWidth="1.2"
            strokeDasharray="3 2.5"
          />
          <RomEndpoint cx={46} cy={20} />
          <RomEndpoint cx={74} cy={20} />

          {/* Left Articulated Arm */}
          <g
            style={{
              transformOrigin: '49px 43px',
              animation: `ex-fly-left 2.3s ${EASE_TEMPO} infinite`,
            }}
          >
            <path d="M49 43 L34 45 L22 41" stroke={BODY} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            <JointPivot cx={49} cy={43} />
            <circle cx="20" cy="40" r="4.5" fill={ACCENT} />
          </g>
          {/* Right Articulated Arm */}
          <g
            style={{
              transformOrigin: '71px 43px',
              animation: `ex-fly-right 2.3s ${EASE_TEMPO} infinite`,
            }}
          >
            <path d="M71 43 L86 45 L98 41" stroke={BODY} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            <JointPivot cx={71} cy={43} />
            <circle cx="100" cy="40" r="4.5" fill={ACCENT} />
          </g>
        </g>
      );

    case 'pushup':
      return (
        <g>
          <line x1="12" y1="88" x2="108" y2="88" stroke={GEAR} strokeWidth="3" strokeLinecap="round" />
          {/* Vertical Chest Depth ROM Line */}
          <line
            x1="36"
            y1="56"
            x2="36"
            y2="77"
            stroke={ACCENT}
            strokeOpacity="0.45"
            strokeWidth="1.2"
            strokeDasharray="3 2.5"
          />
          <RomEndpoint cx={36} cy={56} />
          <RomEndpoint cx={36} cy={77} />

          {/* Anchored Hand -> Elbow -> Shoulder Articulation */}
          <line x1="36" y1="86" x2="43" y2="74" stroke={BODY} strokeWidth="4.8" strokeLinecap="round" />
          <JointPivot cx={36} cy={86} />

          <g
            style={{
              transformOrigin: '94px 85px',
              animation: `ex-pushup-body 2s ${EASE_TEMPO} infinite`,
            }}
          >
            <circle cx="28" cy="66" r="6.5" fill={HEAD} />
            <line x1="35" y1="71" x2="94" y2="85" stroke={BODY} strokeWidth="7.5" strokeLinecap="round" />
            <ellipse
              cx="45"
              cy="73"
              rx="7"
              ry="3.6"
              fill={ACCENT}
              style={{ animation: `ex-muscle-pulse 2s ${EASE_TEMPO} infinite` }}
            />
            <line x1="40" y1="72" x2="43" y2="75" stroke={BODY} strokeWidth="4.8" strokeLinecap="round" />
            <JointPivot cx={94} cy={85} />
          </g>
        </g>
      );

    case 'dip':
      return (
        <g>
          <line x1="28" y1="50" x2="92" y2="50" stroke={GEAR} strokeWidth="3.5" strokeLinecap="round" />
          <line x1="34" y1="50" x2="34" y2="96" stroke={GEAR} strokeWidth="3" />
          <line x1="86" y1="50" x2="86" y2="96" stroke={GEAR} strokeWidth="3" />
          {/* Vertical ROM Guide */}
          <line
            x1="60"
            y1="20"
            x2="60"
            y2="42"
            stroke={ACCENT}
            strokeOpacity="0.45"
            strokeWidth="1.2"
            strokeDasharray="3 2.5"
          />
          <RomEndpoint cx={60} cy={20} />
          <RomEndpoint cx={60} cy={42} />

          {/* Moving Torso */}
          <g style={{ animation: `ex-dip-body 2.1s ${EASE_TEMPO} infinite` }}>
            <circle cx="60" cy="20" r="6.8" fill={HEAD} />
            <rect x="52" y="29" width="16" height="29" rx="6" fill={BODY} />
            <ellipse
              cx="60"
              cy="40"
              rx="7"
              ry="5"
              fill={ACCENT}
              style={{ animation: `ex-muscle-pulse 2.1s ${EASE_TEMPO} infinite` }}
            />
            <path d="M56 58 L55 78 M64 58 L65 78" stroke={BODY} strokeWidth="5.2" strokeLinecap="round" />
            {/* Left & Right Elbows Flexing Above Hands */}
            <g
              style={{
                transformOrigin: '52px 33px',
                animation: `ex-dip-elbow-l 2.1s ${EASE_TEMPO} infinite`,
              }}
            >
              <line x1="52" y1="33" x2="43" y2="48" stroke={BODY} strokeWidth="4.6" strokeLinecap="round" />
            </g>
            <g
              style={{
                transformOrigin: '68px 33px',
                animation: `ex-dip-elbow-r 2.1s ${EASE_TEMPO} infinite`,
              }}
            >
              <line x1="68" y1="33" x2="77" y2="48" stroke={BODY} strokeWidth="4.6" strokeLinecap="round" />
            </g>
          </g>
          {/* Fixed Bar Hands */}
          <JointPivot cx={43} cy={50} />
          <JointPivot cx={77} cy={50} />
        </g>
      );

    case 'pullup':
      return (
        <g>
          <line x1="20" y1="16" x2="100" y2="16" stroke={GEAR} strokeWidth="4" strokeLinecap="round" />
          {/* Vertical Chin-Over-Bar ROM Guide */}
          <line
            x1="60"
            y1="26"
            x2="60"
            y2="46"
            stroke={ACCENT}
            strokeOpacity="0.45"
            strokeWidth="1.2"
            strokeDasharray="3 2.5"
          />
          <RomEndpoint cx={60} cy={26} />
          <RomEndpoint cx={60} cy={46} />

          {/* Left Arm Anchored to Bar (42, 16) */}
          <g
            style={{
              transformOrigin: '42px 16px',
              animation: `ex-pullup-forearm-l 2.2s ${EASE_TEMPO} infinite`,
            }}
          >
            <line x1="42" y1="16" x2="42" y2="34" stroke={BODY} strokeWidth="4.5" strokeLinecap="round" />
            <JointPivot cx={42} cy={16} />
            <g
              style={{
                transformOrigin: '42px 34px',
                animation: `ex-pullup-upper-l 2.2s ${EASE_TEMPO} infinite`,
              }}
            >
              <line x1="42" y1="34" x2="42" y2="55" stroke={BODY} strokeWidth="4.8" strokeLinecap="round" />
              <JointPivot cx={42} cy={34} />
            </g>
          </g>

          {/* Right Arm Anchored to Bar (78, 16) */}
          <g
            style={{
              transformOrigin: '78px 16px',
              animation: `ex-pullup-forearm-r 2.2s ${EASE_TEMPO} infinite`,
            }}
          >
            <line x1="78" y1="16" x2="78" y2="34" stroke={BODY} strokeWidth="4.5" strokeLinecap="round" />
            <JointPivot cx={78} cy={16} />
            <g
              style={{
                transformOrigin: '78px 34px',
                animation: `ex-pullup-upper-r 2.2s ${EASE_TEMPO} infinite`,
              }}
            >
              <line x1="78" y1="34" x2="78" y2="55" stroke={BODY} strokeWidth="4.8" strokeLinecap="round" />
              <JointPivot cx={78} cy={34} />
            </g>
          </g>

          {/* Rising Torso Synchronized with Arm Pull */}
          <g style={{ animation: `ex-pull-vertical 2.2s ${EASE_TEMPO} infinite` }}>
            <circle cx="60" cy="30" r="6.8" fill={HEAD} />
            <rect x="50" y="39" width="20" height="31" rx="7" fill={BODY} />
            <ellipse
              cx="60"
              cy="49"
              rx="9"
              ry="7.5"
              fill={ACCENT}
              style={{ animation: `ex-muscle-pulse 2.2s ${EASE_TEMPO} infinite` }}
            />
            <line x1="55" y1="70" x2="54" y2="90" stroke={BODY} strokeWidth="5.2" strokeLinecap="round" />
            <line x1="65" y1="70" x2="66" y2="90" stroke={BODY} strokeWidth="5.2" strokeLinecap="round" />
          </g>
        </g>
      );

    case 'lat-pulldown':
      return (
        <g>
          <line x1="60" y1="6" x2="60" y2="38" stroke={GEAR} strokeWidth="2" strokeDasharray="3 2" />
          <rect x="44" y="76" width="32" height="5" rx="2.5" fill={GEAR} />
          {/* Bar ROM Guide */}
          <line
            x1="28"
            y1="19"
            x2="28"
            y2="39"
            stroke={ACCENT}
            strokeOpacity="0.45"
            strokeWidth="1.2"
            strokeDasharray="3 2.5"
          />
          <RomEndpoint cx={28} cy={19} />
          <RomEndpoint cx={28} cy={39} />

          {/* Seated Athlete */}
          <circle cx="60" cy="40" r="6.8" fill={HEAD} />
          <rect x="50" y="49" width="20" height="27" rx="6" fill={BODY} />
          <ellipse
            cx="60"
            cy="58"
            rx="9"
            ry="7"
            fill={ACCENT}
            style={{ animation: `ex-muscle-pulse 2.1s ${EASE_TEMPO} infinite` }}
          />
          <path d="M54 76 L44 92 M66 76 L76 92" stroke={BODY} strokeWidth="5.2" strokeLinecap="round" />

          {/* Left Articulated Arm (Shoulder 51,50 -> Elbow 51,35 -> Hand 51,20) */}
          <g
            style={{
              transformOrigin: '51px 50px',
              animation: `ex-lat-upper-l 2.1s ${EASE_TEMPO} infinite`,
            }}
          >
            <line x1="51" y1="50" x2="51" y2="35" stroke={BODY} strokeWidth="4.6" strokeLinecap="round" />
            <JointPivot cx={51} cy={50} />
            <g
              style={{
                transformOrigin: '51px 35px',
                animation: `ex-lat-forearm-l 2.1s ${EASE_TEMPO} infinite`,
              }}
            >
              <line x1="51" y1="35" x2="51" y2="20" stroke={BODY} strokeWidth="4.3" strokeLinecap="round" />
              <JointPivot cx={51} cy={35} />
            </g>
          </g>

          {/* Right Articulated Arm */}
          <g
            style={{
              transformOrigin: '69px 50px',
              animation: `ex-lat-upper-r 2.1s ${EASE_TEMPO} infinite`,
            }}
          >
            <line x1="69" y1="50" x2="69" y2="35" stroke={BODY} strokeWidth="4.6" strokeLinecap="round" />
            <JointPivot cx={69} cy={50} />
            <g
              style={{
                transformOrigin: '69px 35px',
                animation: `ex-lat-forearm-r 2.1s ${EASE_TEMPO} infinite`,
              }}
            >
              <line x1="69" y1="35" x2="69" y2="20" stroke={BODY} strokeWidth="4.3" strokeLinecap="round" />
              <JointPivot cx={69} cy={35} />
            </g>
          </g>

          {/* Pulldown Bar */}
          <g style={{ animation: `ex-press-down 2.1s ${EASE_TEMPO} infinite` }}>
            <line x1="29" y1="20" x2="91" y2="20" stroke={HEAD} strokeWidth="3.5" strokeLinecap="round" />
            <circle cx="34" cy="20" r="2.8" fill={ACCENT} />
            <circle cx="86" cy="20" r="2.8" fill={ACCENT} />
          </g>
        </g>
      );

    case 'barbell-row':
      return (
        <g>
          <line x1="16" y1="92" x2="104" y2="92" stroke={GEAR} strokeWidth="3" strokeLinecap="round" />
          {/* Vertical Bar Pull ROM Guide */}
          <line
            x1="40"
            y1="56"
            x2="40"
            y2="77"
            stroke={ACCENT}
            strokeOpacity="0.45"
            strokeWidth="1.2"
            strokeDasharray="3 2.5"
          />
          <RomEndpoint cx={40} cy={56} />
          <RomEndpoint cx={40} cy={77} />

          {/* Hinged Athlete */}
          <path d="M68 58 L76 90 M62 58 L66 90" stroke={BODY} strokeWidth="5.8" strokeLinecap="round" />
          <line x1="66" y1="56" x2="38" y2="44" stroke={BODY} strokeWidth="9.5" strokeLinecap="round" />
          <circle cx="30" cy="40" r="6.8" fill={HEAD} />
          <ellipse
            cx="50"
            cy="49"
            rx="9"
            ry="5"
            fill={ACCENT}
            style={{ animation: `ex-muscle-pulse 2s ${EASE_TEMPO} infinite` }}
          />
          {/* Shoulder Pivot + Moving Bar & Elbow Tuck */}
          <g style={{ animation: `ex-press-vertical 2s ${EASE_TEMPO} infinite` }}>
            <line x1="42" y1="47" x2="40" y2="76" stroke={BODY} strokeWidth="4.8" strokeLinecap="round" />
            <line x1="24" y1="76" x2="58" y2="76" stroke={HEAD} strokeWidth="3.2" strokeLinecap="round" />
            <circle cx="24" cy="76" r="7" fill={ACCENT} fillOpacity="0.25" stroke={ACCENT} strokeWidth="2.2" />
            <circle cx="24" cy="76" r="2.2" fill={HEAD} />
          </g>
          <JointPivot cx={42} cy={47} />
        </g>
      );

    case 'cable-row':
      return (
        <g>
          <rect x="34" y="75" width="54" height="5" rx="2.5" fill={GEAR} />
          {/* Horizontal Cable ROM Guide */}
          <line
            x1="34"
            y1="54"
            x2="60"
            y2="54"
            stroke={ACCENT}
            strokeOpacity="0.45"
            strokeWidth="1.2"
            strokeDasharray="3 2.5"
          />
          <RomEndpoint cx={34} cy={54} />
          <RomEndpoint cx={60} cy={54} />

          <line x1="14" y1="54" x2="34" y2="54" stroke={GEAR} strokeWidth="2" strokeDasharray="3 2" />
          <circle cx="72" cy="34" r="6.8" fill={HEAD} />
          <rect x="64" y="43" width="16" height="30" rx="6" fill={BODY} />
          <ellipse
            cx="71"
            cy="54"
            rx="7"
            ry="7"
            fill={ACCENT}
            style={{ animation: `ex-muscle-pulse 2.1s ${EASE_TEMPO} infinite` }}
          />
          <line x1="64" y1="73" x2="32" y2="70" stroke={BODY} strokeWidth="5.8" strokeLinecap="round" />
          <g style={{ animation: `ex-row-horizontal 2.1s ${EASE_TEMPO} infinite` }}>
            <line x1="60" y1="49" x2="36" y2="54" stroke={BODY} strokeWidth="4.8" strokeLinecap="round" />
            <rect x="31" y="48" width="6" height="12" rx="2" fill={ACCENT} />
          </g>
          <JointPivot cx={68} cy={49} />
        </g>
      );

    case 'deadlift':
      return (
        <g>
          <line x1="14" y1="92" x2="106" y2="92" stroke={GEAR} strokeWidth="3" strokeLinecap="round" />
          {/* Vertical Midfoot Bar ROM Line */}
          <line
            x1="66"
            y1="53"
            x2="66"
            y2="78"
            stroke={ACCENT}
            strokeOpacity="0.45"
            strokeWidth="1.2"
            strokeDasharray="3 2.5"
          />
          <RomEndpoint cx={66} cy={53} />
          <RomEndpoint cx={66} cy={78} />

          {/* Articulated Ankle -> Knee -> Hip -> Torso -> Hanging Arms */}
          <g
            style={{
              transformOrigin: '56px 90px',
              animation: `ex-dl-shin 2.3s ${EASE_TEMPO} infinite`,
            }}
          >
            <line x1="56" y1="90" x2="56" y2="69" stroke={BODY} strokeWidth="6" strokeLinecap="round" />
            <JointPivot cx={56} cy={90} />
            <g
              style={{
                transformOrigin: '56px 69px',
                animation: `ex-dl-thigh 2.3s ${EASE_TEMPO} infinite`,
              }}
            >
              <line x1="56" y1="69" x2="56" y2="48" stroke={BODY} strokeWidth="6.5" strokeLinecap="round" />
              <ellipse
                cx="56"
                cy="58"
                rx="3.8"
                ry="8"
                fill={ACCENT}
                style={{ animation: `ex-muscle-pulse 2.3s ${EASE_TEMPO} infinite` }}
              />
              <JointPivot cx={56} cy={69} />
              <g
                style={{
                  transformOrigin: '56px 48px',
                  animation: `ex-dl-torso 2.3s ${EASE_TEMPO} infinite`,
                }}
              >
                <line x1="56" y1="48" x2="56" y2="23" stroke={BODY} strokeWidth="8.5" strokeLinecap="round" />
                <circle cx="56" cy="15" r="6.5" fill={HEAD} />
                <JointPivot cx={56} cy={48} />
                {/* Counter-rotating Arm Hanging Vertical to Bar */}
                <g
                  style={{
                    transformOrigin: '56px 26px',
                    animation: `ex-dl-arm 2.3s ${EASE_TEMPO} infinite`,
                  }}
                >
                  <line x1="56" y1="26" x2="56" y2="53" stroke={BODY} strokeWidth="4.6" strokeLinecap="round" />
                  <JointPivot cx={56} cy={26} />
                  <circle cx="56" cy="54" r="9" fill={ACCENT} fillOpacity="0.24" stroke={ACCENT} strokeWidth="2.4" />
                  <circle cx="56" cy="54" r="2.6" fill={HEAD} />
                </g>
              </g>
            </g>
          </g>
        </g>
      );

    case 'overhead-press':
      return (
        <g>
          <line x1="22" y1="94" x2="98" y2="94" stroke={GEAR} strokeWidth="3" strokeLinecap="round" />
          {/* Vertical Bar ROM Path */}
          <line
            x1="34"
            y1="14"
            x2="34"
            y2="37"
            stroke={ACCENT}
            strokeOpacity="0.45"
            strokeWidth="1.2"
            strokeDasharray="3 2.5"
          />
          <RomEndpoint cx={34} cy={14} />
          <RomEndpoint cx={34} cy={37} />

          <circle cx="60" cy="34" r="6.8" fill={HEAD} />
          <rect x="50" y="43" width="20" height="27" rx="6" fill={BODY} />
          <ellipse
            cx="50"
            cy="45"
            rx="4.8"
            ry="4.5"
            fill={ACCENT}
            style={{ animation: `ex-muscle-pulse 2s ${EASE_TEMPO} infinite` }}
          />
          <ellipse
            cx="70"
            cy="45"
            rx="4.8"
            ry="4.5"
            fill={ACCENT}
            style={{ animation: `ex-muscle-pulse 2s ${EASE_TEMPO} infinite` }}
          />
          <line x1="55" y1="70" x2="52" y2="92" stroke={BODY} strokeWidth="5.5" strokeLinecap="round" />
          <line x1="65" y1="70" x2="68" y2="92" stroke={BODY} strokeWidth="5.5" strokeLinecap="round" />

          {/* Left Articulated Arm */}
          <g
            style={{
              transformOrigin: '50px 45px',
              animation: `ex-ohp-upper-l 2s ${EASE_TEMPO} infinite`,
            }}
          >
            <line x1="50" y1="45" x2="50" y2="30" stroke={BODY} strokeWidth="4.6" strokeLinecap="round" />
            <JointPivot cx={50} cy={45} />
            <g
              style={{
                transformOrigin: '50px 30px',
                animation: `ex-ohp-forearm-l 2s ${EASE_TEMPO} infinite`,
              }}
            >
              <line x1="50" y1="30" x2="50" y2="15" stroke={BODY} strokeWidth="4.2" strokeLinecap="round" />
              <JointPivot cx={50} cy={30} />
            </g>
          </g>

          {/* Right Articulated Arm */}
          <g
            style={{
              transformOrigin: '70px 45px',
              animation: `ex-ohp-upper-r 2s ${EASE_TEMPO} infinite`,
            }}
          >
            <line x1="70" y1="45" x2="70" y2="30" stroke={BODY} strokeWidth="4.6" strokeLinecap="round" />
            <JointPivot cx={70} cy={45} />
            <g
              style={{
                transformOrigin: '70px 30px',
                animation: `ex-ohp-forearm-r 2s ${EASE_TEMPO} infinite`,
              }}
            >
              <line x1="70" y1="30" x2="70" y2="15" stroke={BODY} strokeWidth="4.2" strokeLinecap="round" />
              <JointPivot cx={70} cy={30} />
            </g>
          </g>

          {/* Barbell Traveling Vertically */}
          <g style={{ animation: `ex-press-vertical 2s ${EASE_TEMPO} infinite` }}>
            <line x1="28" y1="36" x2="92" y2="36" stroke={HEAD} strokeWidth="3.5" strokeLinecap="round" />
            <rect x="28" y="29" width="5" height="14" rx="2" fill={ACCENT} />
            <rect x="87" y="29" width="5" height="14" rx="2" fill={ACCENT} />
          </g>
        </g>
      );

    case 'lateral-raise':
      return (
        <g>
          <circle cx="60" cy="24" r="6.8" fill={HEAD} />
          <rect x="50" y="34" width="20" height="30" rx="7" fill={BODY} />
          <ellipse
            cx="49"
            cy="37"
            rx="5"
            ry="4.5"
            fill={ACCENT}
            style={{ animation: `ex-muscle-pulse 2.1s ${EASE_TEMPO} infinite` }}
          />
          <ellipse
            cx="71"
            cy="37"
            rx="5"
            ry="4.5"
            fill={ACCENT}
            style={{ animation: `ex-muscle-pulse 2.1s ${EASE_TEMPO} infinite` }}
          />
          <line x1="55" y1="64" x2="52" y2="92" stroke={BODY} strokeWidth="5.5" strokeLinecap="round" />
          <line x1="65" y1="64" x2="68" y2="92" stroke={BODY} strokeWidth="5.5" strokeLinecap="round" />

          {/* Abduction ROM Arcs */}
          <path
            d="M44 68 A30 30 0 0 1 19 37"
            fill="none"
            stroke={ACCENT}
            strokeOpacity="0.45"
            strokeWidth="1.2"
            strokeDasharray="3 2.5"
          />
          <path
            d="M76 68 A30 30 0 0 0 101 37"
            fill="none"
            stroke={ACCENT}
            strokeOpacity="0.45"
            strokeWidth="1.2"
            strokeDasharray="3 2.5"
          />
          <RomEndpoint cx={19} cy={37} />
          <RomEndpoint cx={101} cy={37} />

          <g
            style={{
              transformOrigin: '49px 38px',
              animation: `ex-arm-raise-right 2.1s ${EASE_TEMPO} infinite`,
            }}
          >
            <path d="M49 38 L45 53 L46 68" stroke={BODY} strokeWidth="4.8" strokeLinecap="round" fill="none" />
            <JointPivot cx={49} cy={38} />
            <circle cx="46" cy="70" r="4.5" fill={ACCENT} />
          </g>
          <g
            style={{
              transformOrigin: '71px 38px',
              animation: `ex-arm-raise-left 2.1s ${EASE_TEMPO} infinite`,
            }}
          >
            <path d="M71 38 L75 53 L74 68" stroke={BODY} strokeWidth="4.8" strokeLinecap="round" fill="none" />
            <JointPivot cx={71} cy={38} />
            <circle cx="74" cy="70" r="4.5" fill={ACCENT} />
          </g>
        </g>
      );

    case 'bicep-curl':
      return (
        <g>
          <circle cx="62" cy="24" r="6.8" fill={HEAD} />
          <rect x="54" y="34" width="16" height="30" rx="6" fill={BODY} />
          <line x1="59" y1="64" x2="57" y2="92" stroke={BODY} strokeWidth="5.5" strokeLinecap="round" />
          <line x1="67" y1="64" x2="70" y2="92" stroke={BODY} strokeWidth="5.5" strokeLinecap="round" />
          {/* Curved Elbow Flexion ROM Arc */}
          <path
            d="M52 80 A23 23 0 0 1 36 46"
            fill="none"
            stroke={ACCENT}
            strokeOpacity="0.5"
            strokeWidth="1.2"
            strokeDasharray="3 2.5"
          />
          <RomEndpoint cx={52} cy={80} />
          <RomEndpoint cx={36} cy={46} />

          {/* Upper arm pinned */}
          <line x1="56" y1="40" x2="54" y2="58" stroke={BODY} strokeWidth="5.5" strokeLinecap="round" />
          <ellipse
            cx="55"
            cy="49"
            rx="4.8"
            ry="6"
            fill={ACCENT}
            style={{ animation: `ex-muscle-pulse 1.9s ${EASE_TEMPO} infinite` }}
          />
          {/* Forearm curling */}
          <g
            style={{
              transformOrigin: '54px 58px',
              animation: `ex-curl-forearm 1.9s ${EASE_TEMPO} infinite`,
            }}
          >
            <line x1="54" y1="58" x2="54" y2="80" stroke={BODY} strokeWidth="4.8" strokeLinecap="round" />
            <JointPivot cx={54} cy={58} />
            <circle cx="54" cy="82" r="5" fill={ACCENT} />
          </g>
        </g>
      );

    case 'tricep-pushdown':
      return (
        <g>
          <line x1="34" y1="10" x2="34" y2="54" stroke={GEAR} strokeWidth="2" strokeDasharray="3 2" />
          {/* Tricep Extension ROM Arc */}
          <path
            d="M36 53 A23 23 0 0 0 52 80"
            fill="none"
            stroke={ACCENT}
            strokeOpacity="0.5"
            strokeWidth="1.2"
            strokeDasharray="3 2.5"
          />
          <RomEndpoint cx={36} cy={53} />
          <RomEndpoint cx={52} cy={80} />

          <circle cx="66" cy="24" r="6.8" fill={HEAD} />
          <rect x="58" y="34" width="16" height="30" rx="6" fill={BODY} />
          <line x1="62" y1="64" x2="60" y2="92" stroke={BODY} strokeWidth="5.5" strokeLinecap="round" />
          <line x1="70" y1="64" x2="74" y2="92" stroke={BODY} strokeWidth="5.5" strokeLinecap="round" />
          <line x1="60" y1="40" x2="56" y2="56" stroke={BODY} strokeWidth="5.5" strokeLinecap="round" />
          <ellipse
            cx="60"
            cy="48"
            rx="4.5"
            ry="6"
            fill={ACCENT}
            style={{ animation: `ex-muscle-pulse 1.9s ${EASE_TEMPO} infinite` }}
          />
          <g
            style={{
              transformOrigin: '56px 56px',
              animation: `ex-pushdown-forearm 1.9s ${EASE_TEMPO} infinite`,
            }}
          >
            <line x1="56" y1="56" x2="56" y2="78" stroke={BODY} strokeWidth="4.8" strokeLinecap="round" />
            <JointPivot cx={56} cy={56} />
            <circle cx="56" cy="80" r="4.2" fill={ACCENT} />
          </g>
        </g>
      );

    case 'overhead-tricep':
      return (
        <g>
          {/* Overhead Extension Arc */}
          <path
            d="M72 34 A20 20 0 0 0 58 14"
            fill="none"
            stroke={ACCENT}
            strokeOpacity="0.5"
            strokeWidth="1.2"
            strokeDasharray="3 2.5"
          />
          <RomEndpoint cx={72} cy={34} />
          <RomEndpoint cx={58} cy={14} />

          <circle cx="56" cy="36" r="6.8" fill={HEAD} />
          <rect x="49" y="45" width="15" height="27" rx="6" fill={BODY} />
          <line x1="53" y1="72" x2="51" y2="93" stroke={BODY} strokeWidth="5.5" strokeLinecap="round" />
          <line x1="60" y1="72" x2="62" y2="93" stroke={BODY} strokeWidth="5.5" strokeLinecap="round" />
          {/* Upper arm pointed straight up beside head */}
          <line x1="58" y1="47" x2="58" y2="27" stroke={BODY} strokeWidth="5" strokeLinecap="round" />
          <ellipse
            cx="60"
            cy="37"
            rx="4"
            ry="6.5"
            fill={ACCENT}
            style={{ animation: `ex-muscle-pulse 2s ${EASE_TEMPO} infinite` }}
          />
          {/* Forearm hinges behind head up to lockout */}
          <g
            style={{
              transformOrigin: '58px 27px',
              animation: `ex-oh-tricep-forearm 2s ${EASE_TEMPO} infinite`,
            }}
          >
            <line x1="58" y1="27" x2="58" y2="11" stroke={BODY} strokeWidth="4.6" strokeLinecap="round" />
            <JointPivot cx={58} cy={27} />
            <rect x="52" y="8" width="12" height="5.5" rx="2.5" fill={ACCENT} />
          </g>
        </g>
      );

    case 'squat':
      return (
        <g>
          <line x1="18" y1="92" x2="102" y2="92" stroke={GEAR} strokeWidth="3" strokeLinecap="round" />
          {/* Midfoot Barbell ROM Line */}
          <line
            x1="53"
            y1="25"
            x2="53"
            y2="48"
            stroke={ACCENT}
            strokeOpacity="0.45"
            strokeWidth="1.2"
            strokeDasharray="3 2.5"
          />
          <RomEndpoint cx={53} cy={25} />
          <RomEndpoint cx={53} cy={48} />

          {/* Shoe / Foot */}
          <line x1="52" y1="90" x2="64" y2="90" stroke={BODY} strokeWidth="5" strokeLinecap="round" />

          {/* Articulated Ankle -> Knee -> Hip -> Torso Chain */}
          <g
            style={{
              transformOrigin: '54px 90px',
              animation: `ex-squat-shin 2.2s ${EASE_TEMPO} infinite`,
            }}
          >
            <line x1="54" y1="90" x2="54" y2="68" stroke={BODY} strokeWidth="5.8" strokeLinecap="round" />
            <JointPivot cx={54} cy={90} />
            <g
              style={{
                transformOrigin: '54px 68px',
                animation: `ex-squat-thigh 2.2s ${EASE_TEMPO} infinite`,
              }}
            >
              <line x1="54" y1="68" x2="54" y2="46" stroke={BODY} strokeWidth="6.5" strokeLinecap="round" />
              <ellipse
                cx="54"
                cy="57"
                rx="4.2"
                ry="8"
                fill={ACCENT}
                style={{ animation: `ex-muscle-pulse 2.2s ${EASE_TEMPO} infinite` }}
              />
              <JointPivot cx={54} cy={68} />
              <g
                style={{
                  transformOrigin: '54px 46px',
                  animation: `ex-squat-torso 2.2s ${EASE_TEMPO} infinite`,
                }}
              >
                <line x1="54" y1="46" x2="54" y2="23" stroke={BODY} strokeWidth="8.5" strokeLinecap="round" />
                <circle cx="54" cy="14.5" r="6.5" fill={HEAD} />
                <JointPivot cx={54} cy={46} />
                {/* Barbell Resting on Upper Back */}
                <circle cx="52" cy="24" r="8.5" fill={ACCENT} fillOpacity="0.24" stroke={ACCENT} strokeWidth="2.4" />
                <circle cx="52" cy="24" r="2.6" fill={HEAD} />
              </g>
            </g>
          </g>
        </g>
      );

    case 'lunge':
      return (
        <g>
          <line x1="14" y1="92" x2="106" y2="92" stroke={GEAR} strokeWidth="3" strokeLinecap="round" />
          {/* Vertical Hip Drop ROM */}
          <line
            x1="56"
            y1="42"
            x2="56"
            y2="60"
            stroke={ACCENT}
            strokeOpacity="0.45"
            strokeWidth="1.2"
            strokeDasharray="3 2.5"
          />
          <RomEndpoint cx={56} cy={42} />
          <RomEndpoint cx={56} cy={60} />

          {/* Front Foot Anchored at (36, 90) */}
          <g
            style={{
              transformOrigin: '36px 90px',
              animation: `ex-lunge-front-shin 2.1s ${EASE_TEMPO} infinite`,
            }}
          >
            <line x1="36" y1="90" x2="36" y2="70" stroke={BODY} strokeWidth="5.8" strokeLinecap="round" />
            <JointPivot cx={36} cy={90} />
          </g>

          <g style={{ animation: `ex-lunge-drop 2.1s ${EASE_TEMPO} infinite` }}>
            <circle cx="56" cy="21" r="6.8" fill={HEAD} />
            <rect x="49" y="30" width="14" height="27" rx="5" fill={BODY} />
            <ellipse
              cx="45"
              cy="63"
              rx="6"
              ry="5.5"
              fill={ACCENT}
              style={{ animation: `ex-muscle-pulse 2.1s ${EASE_TEMPO} infinite` }}
            />
            <line x1="53" y1="56" x2="38" y2="69" stroke={BODY} strokeWidth="6" strokeLinecap="round" />
            <g
              style={{
                transformOrigin: '60px 56px',
                animation: `ex-lunge-rear-thigh 2.1s ${EASE_TEMPO} infinite`,
              }}
            >
              <path d="M60 56 L68 72 L83 74" stroke={BODY} strokeWidth="5.8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            </g>
            <circle cx="48" cy="54" r="3.6" fill={WARM} />
            <circle cx="64" cy="54" r="3.6" fill={WARM} />
            <JointPivot cx={56} cy={56} />
          </g>
        </g>
      );

    case 'leg-press':
      return (
        <g>
          {/* Seat & Backrest */}
          <path d="M22 86 L54 86 L24 56" stroke={GEAR} strokeWidth="5" strokeLinecap="round" fill="none" />
          {/* 45-degree Sled ROM Track */}
          <line
            x1="72"
            y1="56"
            x2="92"
            y2="38"
            stroke={ACCENT}
            strokeOpacity="0.45"
            strokeWidth="1.2"
            strokeDasharray="3 2.5"
          />
          <RomEndpoint cx={72} cy={56} />
          <RomEndpoint cx={92} cy={38} />

          <circle cx="34" cy="52" r="6.5" fill={HEAD} />
          <line x1="36" y1="59" x2="50" y2="78" stroke={BODY} strokeWidth="9" strokeLinecap="round" />

          {/* Articulated Hip -> Knee -> Foot Plate */}
          <g
            style={{
              transformOrigin: '50px 78px',
              animation: `ex-legpress-thigh 2.1s ${EASE_TEMPO} infinite`,
            }}
          >
            <line x1="50" y1="78" x2="72" y2="78" stroke={BODY} strokeWidth="6.2" strokeLinecap="round" />
            <ellipse
              cx="61"
              cy="76"
              rx="7.5"
              ry="4"
              fill={ACCENT}
              style={{ animation: `ex-muscle-pulse 2.1s ${EASE_TEMPO} infinite` }}
            />
            <JointPivot cx={50} cy={78} />
            <g
              style={{
                transformOrigin: '72px 78px',
                animation: `ex-legpress-shin 2.1s ${EASE_TEMPO} infinite`,
              }}
            >
              <line x1="72" y1="78" x2="94" y2="78" stroke={BODY} strokeWidth="5.6" strokeLinecap="round" />
              <JointPivot cx={72} cy={78} />
            </g>
          </g>

          <g style={{ animation: `ex-legpress-sled 2.1s ${EASE_TEMPO} infinite` }}>
            <rect x="74" y="34" width="6.5" height="26" rx="3" transform="rotate(-40 77 47)" fill={ACCENT} />
          </g>
        </g>
      );

    case 'leg-extension':
      return (
        <g>
          <path d="M32 62 L64 62 L64 90" stroke={GEAR} strokeWidth="4" strokeLinecap="round" fill="none" />
          {/* Curved Knee Extension ROM Arc */}
          <path
            d="M64 88 A26 26 0 0 0 90 62"
            fill="none"
            stroke={ACCENT}
            strokeOpacity="0.5"
            strokeWidth="1.2"
            strokeDasharray="3 2.5"
          />
          <RomEndpoint cx={64} cy={88} />
          <RomEndpoint cx={90} cy={62} />

          <circle cx="44" cy="28" r="6.8" fill={HEAD} />
          <line x1="44" y1="36" x2="46" y2="60" stroke={BODY} strokeWidth="9" strokeLinecap="round" />
          <line x1="46" y1="60" x2="66" y2="60" stroke={BODY} strokeWidth="6.5" strokeLinecap="round" />
          <ellipse
            cx="57"
            cy="58"
            rx="8"
            ry="4"
            fill={ACCENT}
            style={{ animation: `ex-muscle-pulse 2s ${EASE_TEMPO} infinite` }}
          />
          <g
            style={{
              transformOrigin: '66px 60px',
              animation: `ex-leg-swing 2s ${EASE_TEMPO} infinite`,
            }}
          >
            <line x1="66" y1="60" x2="66" y2="86" stroke={BODY} strokeWidth="5.8" strokeLinecap="round" />
            <JointPivot cx={66} cy={60} />
            <circle cx="68" cy="84" r="4.5" fill={ACCENT} />
          </g>
        </g>
      );

    case 'leg-curl':
      return (
        <g>
          <rect x="20" y="64" width="72" height="5" rx="2.5" fill={GEAR} />
          {/* Curved Hamstring Curl ROM Arc */}
          <path
            d="M96 60 A24 24 0 0 0 74 35"
            fill="none"
            stroke={ACCENT}
            strokeOpacity="0.5"
            strokeWidth="1.2"
            strokeDasharray="3 2.5"
          />
          <RomEndpoint cx={96} cy={60} />
          <RomEndpoint cx={74} cy={35} />

          <circle cx="30" cy="52" r="6.5" fill={HEAD} />
          <line x1="37" y1="56" x2="72" y2="59" stroke={BODY} strokeWidth="8.5" strokeLinecap="round" />
          <ellipse
            cx="61"
            cy="57"
            rx="9"
            ry="4"
            fill={ACCENT}
            style={{ animation: `ex-muscle-pulse 2s ${EASE_TEMPO} infinite` }}
          />
          <g
            style={{
              transformOrigin: '72px 59px',
              animation: `ex-leg-curl-swing 2s ${EASE_TEMPO} infinite`,
            }}
          >
            <line x1="72" y1="59" x2="96" y2="59" stroke={BODY} strokeWidth="5.8" strokeLinecap="round" />
            <JointPivot cx={72} cy={59} />
            <circle cx="94" cy="57" r="4.5" fill={ACCENT} />
          </g>
        </g>
      );

    case 'calf-raise':
      return (
        <g>
          <rect x="44" y="88" width="32" height="6" rx="2" fill={GEAR} />
          {/* Vertical Heel Travel ROM */}
          <line
            x1="80"
            y1="66"
            x2="80"
            y2="84"
            stroke={ACCENT}
            strokeOpacity="0.5"
            strokeWidth="1.2"
            strokeDasharray="3 2.5"
          />
          <RomEndpoint cx={80} cy={66} />
          <RomEndpoint cx={80} cy={84} />

          <g style={{ animation: `ex-calf-lift 1.8s ${EASE_TEMPO} infinite` }}>
            <circle cx="60" cy="20" r="6.8" fill={HEAD} />
            <rect x="52" y="29" width="16" height="28" rx="6" fill={BODY} />
            <line x1="56" y1="57" x2="55" y2="85" stroke={BODY} strokeWidth="5.5" strokeLinecap="round" />
            <line x1="64" y1="57" x2="65" y2="85" stroke={BODY} strokeWidth="5.5" strokeLinecap="round" />
            <ellipse
              cx="60"
              cy="73"
              rx="6.8"
              ry="7"
              fill={ACCENT}
              style={{ animation: `ex-muscle-pulse 1.8s ${EASE_TEMPO} infinite` }}
            />
          </g>
        </g>
      );

    case 'core-crunch':
      return (
        <g>
          <line x1="16" y1="88" x2="104" y2="88" stroke={GEAR} strokeWidth="3" strokeLinecap="round" />
          {/* Spinal Flexion Arc */}
          <path
            d="M28 69 A32 32 0 0 1 48 48"
            fill="none"
            stroke={ACCENT}
            strokeOpacity="0.5"
            strokeWidth="1.2"
            strokeDasharray="3 2.5"
          />
          <RomEndpoint cx={28} cy={69} />
          <RomEndpoint cx={48} cy={48} />

          <path
            d="M62 82 L78 68 L94 84"
            stroke={BODY}
            strokeWidth="6"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
          <ellipse
            cx="54"
            cy="78"
            rx="8"
            ry="4.5"
            fill={ACCENT}
            style={{ animation: `ex-muscle-pulse 2s ${EASE_TEMPO} infinite` }}
          />
          <g
            style={{
              transformOrigin: '62px 82px',
              animation: `ex-crunch-curl 2s ${EASE_TEMPO} infinite`,
            }}
          >
            <line x1="62" y1="82" x2="34" y2="74" stroke={BODY} strokeWidth="9" strokeLinecap="round" />
            <circle cx="26" cy="70" r="6.5" fill={HEAD} />
            <JointPivot cx={62} cy={82} />
          </g>
        </g>
      );

    case 'plank':
      return (
        <g>
          <line x1="14" y1="84" x2="106" y2="84" stroke={GEAR} strokeWidth="3" strokeLinecap="round" />
          {/* Spinal Neutral Alignment Line */}
          <line
            x1="28"
            y1="50"
            x2="94"
            y2="71"
            stroke={ACCENT}
            strokeOpacity="0.45"
            strokeWidth="1.2"
            strokeDasharray="3 2.5"
          />
          <g style={{ animation: `ex-plank-brace 2.6s ${EASE_TEMPO} infinite` }}>
            <circle cx="26" cy="54" r="6.5" fill={HEAD} />
            <line x1="33" y1="58" x2="94" y2="76" stroke={BODY} strokeWidth="8.5" strokeLinecap="round" />
            <path
              d="M36 60 L34 82 L44 82"
              stroke={BODY}
              strokeWidth="5"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
            <ellipse
              cx="62"
              cy="68"
              rx="13"
              ry="4.5"
              fill={ACCENT}
              style={{ animation: `ex-muscle-pulse 2.2s ${EASE_TEMPO} infinite` }}
            />
          </g>
        </g>
      );

    case 'cardio-cycle':
      return (
        <g>
          <circle cx="38" cy="78" r="14" stroke={GEAR} strokeWidth="2.8" fill="none" />
          <circle cx="82" cy="78" r="14" stroke={GEAR} strokeWidth="2.8" fill="none" />
          <path d="M38 78 L58 64 L76 48 M58 64 L82 78" stroke={GEAR} strokeWidth="3" strokeLinecap="round" fill="none" />
          <circle cx="56" cy="26" r="6.5" fill={HEAD} />
          <line x1="56" y1="34" x2="48" y2="58" stroke={BODY} strokeWidth="8" strokeLinecap="round" />
          <line x1="56" y1="38" x2="74" y2="48" stroke={BODY} strokeWidth="4.5" strokeLinecap="round" />
          <g
            style={{
              transformOrigin: '58px 74px',
              animation: 'ex-pedal-spin 1.3s linear infinite',
            }}
          >
            <circle cx="58" cy="74" r="9.5" stroke={ACCENT} strokeWidth="2.2" strokeDasharray="6 4" fill="none" />
            <line x1="58" y1="74" x2="58" y2="65" stroke={HEAD} strokeWidth="2.4" strokeLinecap="round" />
            <circle cx="58" cy="65" r="2.2" fill={ACCENT} />
          </g>
        </g>
      );

    case 'cardio-row':
      return (
        <g>
          <line x1="14" y1="84" x2="106" y2="84" stroke={GEAR} strokeWidth="3.5" strokeLinecap="round" />
          {/* Horizontal Stroke ROM */}
          <line
            x1="40"
            y1="52"
            x2="66"
            y2="52"
            stroke={ACCENT}
            strokeOpacity="0.45"
            strokeWidth="1.2"
            strokeDasharray="3 2.5"
          />
          <RomEndpoint cx={40} cy={52} />
          <RomEndpoint cx={66} cy={52} />

          <g style={{ animation: `ex-row-horizontal 1.9s ${EASE_TEMPO} infinite` }}>
            <g
              style={{
                transformOrigin: '60px 70px',
                animation: `ex-row-torso 1.9s ${EASE_TEMPO} infinite`,
              }}
            >
              <circle cx="62" cy="36" r="6.8" fill={HEAD} />
              <line x1="60" y1="44" x2="60" y2="70" stroke={BODY} strokeWidth="8.5" strokeLinecap="round" />
              <line x1="60" y1="50" x2="38" y2="52" stroke={BODY} strokeWidth="4.5" strokeLinecap="round" />
              <rect x="33" y="47" width="5" height="10" rx="2" fill={ACCENT} />
            </g>
          </g>
          <path d="M58 72 L30 78" stroke={BODY} strokeWidth="5.2" strokeLinecap="round" />
        </g>
      );

    case 'cardio-run':
      return (
        <g>
          <line x1="14" y1="90" x2="106" y2="90" stroke={GEAR} strokeWidth="3" strokeLinecap="round" />
          <circle cx="62" cy="24" r="6.8" fill={HEAD} />
          <line x1="60" y1="33" x2="54" y2="58" stroke={BODY} strokeWidth="8.5" strokeLinecap="round" />
          {/* Two-Segment Articulated Stride Legs */}
          <g
            style={{
              transformOrigin: '54px 58px',
              animation: `ex-stride-a 1.15s ${EASE_TEMPO} infinite`,
            }}
          >
            <line x1="54" y1="58" x2="54" y2="73" stroke={BODY} strokeWidth="5.5" strokeLinecap="round" />
            <JointPivot cx={54} cy={58} />
            <g
              style={{
                transformOrigin: '54px 73px',
                animation: `ex-stride-knee 1.15s ${EASE_TEMPO} infinite`,
              }}
            >
              <line x1="54" y1="73" x2="54" y2="87" stroke={BODY} strokeWidth="4.8" strokeLinecap="round" />
            </g>
          </g>
          <g
            style={{
              transformOrigin: '54px 58px',
              animation: `ex-stride-b 1.15s ${EASE_TEMPO} infinite`,
            }}
          >
            <line x1="54" y1="58" x2="54" y2="73" stroke={ACCENT} strokeWidth="5.5" strokeLinecap="round" />
            <g
              style={{
                transformOrigin: '54px 73px',
                animation: `ex-stride-knee 1.15s ${EASE_TEMPO} infinite`,
              }}
            >
              <line x1="54" y1="73" x2="54" y2="87" stroke={ACCENT} strokeWidth="4.8" strokeLinecap="round" />
            </g>
          </g>
        </g>
      );

    case 'mobility':
    default:
      return (
        <g>
          <line x1="18" y1="90" x2="102" y2="90" stroke={GEAR} strokeWidth="3" strokeLinecap="round" />
          <path
            d="M36 56 A26 26 0 0 1 60 15 A26 26 0 0 1 84 56"
            fill="none"
            stroke={ACCENT}
            strokeOpacity="0.4"
            strokeWidth="1.2"
            strokeDasharray="3 2.5"
          />
          <circle cx="60" cy="26" r="6.8" fill={HEAD} />
          <rect x="52" y="35" width="16" height="27" rx="6" fill={BODY} />
          <line x1="56" y1="62" x2="48" y2="88" stroke={BODY} strokeWidth="5.5" strokeLinecap="round" />
          <line x1="64" y1="62" x2="72" y2="88" stroke={BODY} strokeWidth="5.5" strokeLinecap="round" />
          <g
            style={{
              transformOrigin: '52px 39px',
              animation: `ex-arm-raise-right 2.4s ${EASE_TEMPO} infinite`,
            }}
          >
            <line x1="52" y1="39" x2="48" y2="62" stroke={ACCENT} strokeWidth="4.8" strokeLinecap="round" />
            <JointPivot cx={52} cy={39} />
          </g>
          <g
            style={{
              transformOrigin: '68px 39px',
              animation: `ex-arm-raise-left 2.4s ${EASE_TEMPO} infinite`,
            }}
          >
            <line x1="68" y1="39" x2="72" y2="62" stroke={ACCENT} strokeWidth="4.8" strokeLinecap="round" />
            <JointPivot cx={68} cy={39} />
          </g>
        </g>
      );
  }
}

export const ExerciseAnimation: React.FC<ExerciseAnimationProps> = ({
  exerciseName,
  muscleGroup,
  equipment = '',
  language = 'en',
  size = 'md',
  paused = false,
  speed = 1,
  className = '',
}) => {
  const design = resolveExerciseDesignInfo(exerciseName, muscleGroup, equipment, language);
  const stageRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const node = stageRef.current;
    if (!node || typeof node.getAnimations !== 'function') return;
    for (const anim of node.getAnimations({ subtree: true })) {
      anim.playbackRate = speed;
    }
  }, [speed, design.motionKey, paused]);

  const dims =
    size === 'sm'
      ? 'w-12 h-12 rounded-xl'
      : size === 'lg'
        ? 'w-56 h-48 rounded-2xl'
        : 'w-20 h-[68px] rounded-xl';

  return (
    <div
      ref={stageRef}
      className={`relative ex-anim-stage ${paused ? 'ex-anim-paused' : ''} ${dims} bg-[var(--pe-inset)] border border-[var(--pe-border)] flex items-center justify-center overflow-hidden shrink-0 ${className}`}
      style={{
        backgroundImage:
          'radial-gradient(80% 70% at 50% 42%, color-mix(in srgb, var(--pe-accent-teal) 9%, transparent) 0%, transparent 72%), linear-gradient(to bottom, transparent 74%, color-mix(in srgb, var(--pe-border-strong) 18%, transparent) 100%)',
      }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 120 104" className="w-full h-full relative z-[1]">
        {renderMotionSvg(design.motionKey)}
      </svg>
      {paused && size !== 'sm' && (
        <span className="absolute top-1.5 right-1.5 z-[2] w-5 h-5 rounded-md bg-[var(--pe-surface)] border border-[var(--pe-border)] flex items-center justify-center text-[var(--pe-text-muted)]">
          <Pause className="w-3 h-3" />
        </span>
      )}
    </div>
  );
};

interface ExerciseGuideModalProps {
  open: boolean;
  onClose: () => void;
  exerciseName: string;
  muscleGroup: string;
  equipment: string;
  language: AppLanguage;
  bestWeight?: number;
  bestEst1RM?: number;
  weightUnit: string;
  overloadSuggestion?: ProgressiveOverloadSuggestion | null;
  labels: {
    formGuide: string;
    primaryMuscles: string;
    formCues: string;
    playAnimation: string;
    pauseAnimation: string;
    bestWeight: string;
    best1rm: string;
  };
}

export const MuscleEngagementDiagram: React.FC<{
  engagement: MuscleEngagement;
  size?: 'xs' | 'sm' | 'md';
  className?: string;
}> = ({ engagement, size = 'sm', className = '' }) => {
  const zoneState = (zone: MuscleZoneId): 'primary' | 'secondary' | 'idle' => {
    if (engagement.primaryZones.includes(zone)) return 'primary';
    if (engagement.secondaryZones.includes(zone)) return 'secondary';
    return 'idle';
  };

  const zoneFill = (zone: MuscleZoneId) => {
    const st = zoneState(zone);
    if (st === 'primary') return 'var(--pe-accent-teal)';
    if (st === 'secondary') return 'var(--pe-accent-amber)';
    return 'var(--pe-border-strong)';
  };

  const zoneOpacity = (zone: MuscleZoneId) => {
    const st = zoneState(zone);
    if (st === 'primary') return 0.95;
    if (st === 'secondary') return 0.68;
    return 0.34;
  };

  const dims =
    size === 'xs'
      ? 'w-11 h-10'
      : size === 'md'
        ? 'w-20 h-16'
        : 'w-14 h-12';

  return (
    <div
      className={`${dims} rounded-xl bg-[var(--pe-inset)] flex items-center justify-center p-1 shrink-0 ${className}`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 112 96" className="w-full h-full">
        {/* Anterior Silhouette (Left: cx=30) */}
        <circle cx="30" cy="12" r="5.5" fill="var(--pe-border-strong)" opacity="0.5" />
        {/* Neck */}
        <rect x="27.5" y="17.5" width="5" height="4" rx="2" fill="var(--pe-border-strong)" opacity="0.45" />
        {/* Shoulders (Deltoids) */}
        <ellipse cx="18.5" cy="25" rx="4.2" ry="3.8" fill={zoneFill('shoulders')} opacity={zoneOpacity('shoulders')} />
        <ellipse cx="41.5" cy="25" rx="4.2" ry="3.8" fill={zoneFill('shoulders')} opacity={zoneOpacity('shoulders')} />
        {/* Chest (Pectorals) */}
        <path
          d="M21.5 22.5 Q30 24.5 38.5 22.5 L37.5 34 Q30 35.5 22.5 34 Z"
          fill={zoneFill('chest')}
          opacity={zoneOpacity('chest')}
        />
        {/* Core / Abs */}
        <rect
          x="24"
          y="35.5"
          width="12"
          height="16.5"
          rx="3"
          fill={zoneFill('core')}
          opacity={zoneOpacity('core')}
        />
        {/* Biceps */}
        <rect x="14.5" y="29.5" width="4.5" height="11" rx="2.2" fill={zoneFill('biceps')} opacity={zoneOpacity('biceps')} />
        <rect x="41" y="29.5" width="4.5" height="11" rx="2.2" fill={zoneFill('biceps')} opacity={zoneOpacity('biceps')} />
        {/* Forearms */}
        <rect x="13.5" y="41.5" width="4" height="11" rx="2" fill={zoneFill('forearms')} opacity={zoneOpacity('forearms')} />
        <rect x="42.5" y="41.5" width="4" height="11" rx="2" fill={zoneFill('forearms')} opacity={zoneOpacity('forearms')} />
        {/* Quads */}
        <rect x="22" y="54" width="6.8" height="20" rx="3" fill={zoneFill('quads')} opacity={zoneOpacity('quads')} />
        <rect x="31.2" y="54" width="6.8" height="20" rx="3" fill={zoneFill('quads')} opacity={zoneOpacity('quads')} />
        {/* Shins / Lower Legs */}
        <rect x="23" y="75.5" width="5" height="15" rx="2.3" fill={zoneFill('calves')} opacity={zoneOpacity('calves') * 0.6} />
        <rect x="32" y="75.5" width="5" height="15" rx="2.3" fill={zoneFill('calves')} opacity={zoneOpacity('calves') * 0.6} />

        {/* Divider */}
        <line x1="56" y1="14" x2="56" y2="86" stroke="var(--pe-border)" strokeWidth="1" strokeDasharray="2 2" />

        {/* Posterior Silhouette (Right: cx=82) */}
        <circle cx="82" cy="12" r="5.5" fill="var(--pe-border-strong)" opacity="0.5" />
        {/* Upper Back & Traps */}
        <path
          d="M73 21.5 L82 18.5 L91 21.5 L89 32 L75 32 Z"
          fill={zoneFill('upper_back')}
          opacity={zoneOpacity('upper_back')}
        />
        {/* Rear Shoulders */}
        <ellipse cx="70.5" cy="25" rx="4" ry="3.6" fill={zoneFill('shoulders')} opacity={zoneOpacity('shoulders')} />
        <ellipse cx="93.5" cy="25" rx="4" ry="3.6" fill={zoneFill('shoulders')} opacity={zoneOpacity('shoulders')} />
        {/* Lats */}
        <path
          d="M74 32.5 L90 32.5 L87 46 L77 46 Z"
          fill={zoneFill('lats')}
          opacity={zoneOpacity('lats')}
        />
        {/* Triceps */}
        <rect x="66.5" y="29.5" width="4.5" height="11.5" rx="2.2" fill={zoneFill('triceps')} opacity={zoneOpacity('triceps')} />
        <rect x="93" y="29.5" width="4.5" height="11.5" rx="2.2" fill={zoneFill('triceps')} opacity={zoneOpacity('triceps')} />
        {/* Posterior Forearms */}
        <rect x="65.5" y="42" width="4" height="10.5" rx="2" fill={zoneFill('forearms')} opacity={zoneOpacity('forearms')} />
        <rect x="94.5" y="42" width="4" height="10.5" rx="2" fill={zoneFill('forearms')} opacity={zoneOpacity('forearms')} />
        {/* Glutes */}
        <rect x="74" y="47.5" width="7.2" height="9" rx="3.2" fill={zoneFill('glutes')} opacity={zoneOpacity('glutes')} />
        <rect x="82.8" y="47.5" width="7.2" height="9" rx="3.2" fill={zoneFill('glutes')} opacity={zoneOpacity('glutes')} />
        {/* Hamstrings */}
        <rect x="74.5" y="57.5" width="6.5" height="16.5" rx="3" fill={zoneFill('hamstrings')} opacity={zoneOpacity('hamstrings')} />
        <rect x="83" y="57.5" width="6.5" height="16.5" rx="3" fill={zoneFill('hamstrings')} opacity={zoneOpacity('hamstrings')} />
        {/* Calves */}
        <rect x="75" y="75.5" width="5.2" height="15" rx="2.5" fill={zoneFill('calves')} opacity={zoneOpacity('calves')} />
        <rect x="83.8" y="75.5" width="5.2" height="15" rx="2.5" fill={zoneFill('calves')} opacity={zoneOpacity('calves')} />

        {/* Cardio Pulse Ring Accent when Cardiovascular */}
        {zoneState('cardio') !== 'idle' && (
          <circle
            cx="30"
            cy="28.5"
            r="4.2"
            fill="none"
            stroke="var(--pe-accent-teal)"
            strokeWidth="1.6"
          />
        )}
      </svg>
    </div>
  );
};

export const ExerciseGuideModal: React.FC<ExerciseGuideModalProps> = ({
  open,
  onClose,
  exerciseName,
  muscleGroup,
  equipment,
  language,
  bestWeight = 0,
  bestEst1RM = 0,
  weightUnit,
  overloadSuggestion = null,
  labels,
}) => {
  const [paused, setPaused] = useState(false);
  const [speed, setSpeed] = useState<0.6 | 1 | 1.4>(1);
  const romRef = useRef<HTMLDivElement | null>(null);
  const prefersReducedMotion = Boolean(useReducedMotion());

  const design = resolveExerciseDesignInfo(exerciseName, muscleGroup, equipment, language);
  const muscleLabel = getLocalizedMuscleGroupLabel(muscleGroup, language);
  const equipmentLabel = getLocalizedEquipmentLabel(equipment, language);
  const romLabels = ROM_PHASE_LABELS[language] ?? ROM_PHASE_LABELS.en;
  const sheetVariants = createSheetVariants(prefersReducedMotion);

  useEffect(() => {
    const node = romRef.current;
    if (!node || typeof node.getAnimations !== 'function') return;
    for (const anim of node.getAnimations({ subtree: true })) {
      anim.playbackRate = speed;
    }
  }, [speed, open, paused]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="exercise-guide-backdrop"
          initial={{ opacity: 0 }}
          animate={{
            opacity: 1,
            transition: { duration: prefersReducedMotion ? 0.08 : DURATION.fast, ease: EASE_OUT_EXPO },
          }}
          exit={{
            opacity: 0,
            transition: { duration: prefersReducedMotion ? 0.06 : DURATION.micro, ease: EASE_IN_FAST },
          }}
          className="fixed inset-0 z-[70] bg-black/70 backdrop-blur-xs flex items-end sm:items-center justify-center pt-[max(0.75rem,env(safe-area-inset-top))] pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)] sm:p-4 sm:pt-[max(1rem,env(safe-area-inset-top))] sm:pb-[max(1rem,env(safe-area-inset-bottom))]"
          role="dialog"
          aria-modal="true"
          aria-label={exerciseName}
          onClick={onClose}
        >
          <motion.div
            key="exercise-guide-sheet"
            variants={sheetVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            className="w-full sm:max-w-lg bg-[var(--pe-surface)] rounded-t-3xl sm:rounded-2xl border border-[var(--pe-border)] max-h-[90dvh] pb-[env(safe-area-inset-bottom)] sm:pb-0 flex flex-col overflow-hidden shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-[var(--pe-border)] flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="text-[11px] font-medium text-[var(--pe-text-muted)] truncate">
                  {labels.formGuide} · {muscleLabel}
                  {equipmentLabel ? ` · ${equipmentLabel}` : ''}
                </div>
                <h3 className="font-display text-base font-bold text-[var(--pe-text)] truncate">
                  {exerciseName}
                </h3>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[var(--pe-text-muted)] hover:text-[var(--pe-text)] hover:bg-[var(--pe-control)] transition-colors"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-5 overflow-y-auto">
              {/* Motion Stage + Clean ROM Phase Indicator */}
              <div className="flex flex-col items-center gap-3">
                <ExerciseAnimation
                  exerciseName={exerciseName}
                  muscleGroup={muscleGroup}
                  equipment={equipment}
                  language={language}
                  size="lg"
                  paused={paused}
                  speed={speed}
                />

                <div ref={romRef} className={`w-full max-w-[260px] space-y-1.5 ${paused ? 'ex-anim-paused' : ''}`}>
                  <div className="flex items-center justify-between text-[11px] text-[var(--pe-text-muted)]">
                    <span>{romLabels.start}</span>
                    <span className="font-medium text-[var(--pe-accent-teal)]">{romLabels.peak}</span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-[var(--pe-track)] overflow-hidden">
                    <div
                      className="h-full w-full rounded-full bg-[var(--pe-accent-teal)] origin-left will-change-transform"
                      style={{
                        animation: prefersReducedMotion
                          ? undefined
                          : `ex-rom-sweep 2.1s ${EASE_TEMPO} infinite`,
                      }}
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => setPaused((p) => !p)}
                    className="inline-flex items-center gap-1.5 min-h-[40px] sm:min-h-[34px] px-3 py-1 rounded-lg bg-[var(--pe-inset)] hover:bg-[var(--pe-control)] border border-[var(--pe-border)] text-xs font-semibold text-[var(--pe-text)] whitespace-nowrap transition-colors"
                  >
                    {paused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
                    <span>{paused ? labels.playAnimation : labels.pauseAnimation}</span>
                  </button>

                  <div className="inline-flex items-center gap-1 p-0.5 rounded-lg bg-[var(--pe-inset)] border border-[var(--pe-border)]">
                    <Gauge className="w-3.5 h-3.5 text-[var(--pe-text-muted)] ml-1.5 mr-0.5" />
                    {([0.6, 1, 1.4] as const).map((rate) => (
                      <button
                        key={rate}
                        type="button"
                        onClick={() => setSpeed(rate)}
                        className={`min-h-[34px] sm:min-h-[28px] px-2 py-0.5 rounded-md font-mono text-[11px] font-semibold transition-colors ${
                          speed === rate
                            ? 'bg-[var(--pe-accent-teal)] text-white dark:text-[#08120F]'
                            : 'text-[var(--pe-text-muted)] hover:text-[var(--pe-text)]'
                        }`}
                      >
                        {rate}x
                      </button>
                    ))}
                  </div>

                  <span className="min-h-[34px] sm:min-h-[30px] px-2.5 py-1 rounded-lg bg-[var(--pe-inset)] border border-[var(--pe-border)] font-mono text-[11px] font-semibold text-[var(--pe-text-secondary)] inline-flex items-center">
                    {romLabels.tempo}
                  </span>
                </div>
              </div>

              {overloadSuggestion && (
                <div className="p-3 rounded-xl border border-[var(--pe-accent-teal)]/35 bg-[var(--pe-inset)] flex items-start gap-2.5">
                  <TrendingUp className="w-4 h-4 text-[var(--pe-accent-teal)] shrink-0 mt-0.5" />
                  <div className="min-w-0">
                    <div className="text-[11px] font-medium text-[var(--pe-text-muted)]">
                      {romLabels.overloadHint}
                    </div>
                    <div className="text-xs font-bold text-[var(--pe-text)]">
                      {overloadSuggestion.headline}
                    </div>
                    <div className="text-[11px] text-[var(--pe-text-secondary)] mt-0.5">
                      {overloadSuggestion.rationale}
                    </div>
                  </div>
                </div>
              )}

              {/* Clean Single-Elevation Stats Strip */}
              <div className="pt-4 border-t border-[var(--pe-border)] grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="flex items-center gap-3 min-w-0">
                  <MuscleEngagementDiagram engagement={design.engagement} size="sm" />
                  <div className="min-w-0">
                    <div className="text-[var(--pe-text-muted)]">{labels.primaryMuscles}</div>
                    <div className="font-semibold text-[var(--pe-text)] mt-0.5 truncate">
                      {design.primaryMuscle}
                    </div>
                    {design.secondaryMuscles.length > 0 && (
                      <div className="text-[11px] text-[var(--pe-text-muted)] mt-0.5 truncate">
                        {design.secondaryMuscles.join(' · ')}
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 sm:pl-4 sm:border-l sm:border-[var(--pe-border)]">
                  <div>
                    <div className="text-[var(--pe-text-muted)]">{labels.best1rm}</div>
                    <div className="font-mono text-base font-bold text-[var(--pe-accent-teal)] tabular-nums mt-0.5">
                      {bestEst1RM > 0 ? `${bestEst1RM} ${weightUnit}` : '—'}
                    </div>
                    {bestWeight > 0 && (
                      <div className="text-[11px] font-mono text-[var(--pe-text-muted)] tabular-nums">
                        {labels.bestWeight}: {bestWeight} {weightUnit}
                      </div>
                    )}
                  </div>
                  <Trophy className="w-5 h-5 text-[var(--pe-accent-amber)] shrink-0" />
                </div>
              </div>

              {/* Unboxed Form Cues */}
              <div className="pt-4 border-t border-[var(--pe-border)] space-y-2.5">
                <h4 className="text-xs font-semibold text-[var(--pe-text-secondary)]">
                  {labels.formCues}
                </h4>
                <ul className="space-y-2 text-xs text-[var(--pe-text-secondary)]">
                  {design.cues.map((cue, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <span className="font-mono text-[var(--pe-accent-teal)] font-bold tabular-nums shrink-0">
                        0{idx + 1}.
                      </span>
                      <span>{cue}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
