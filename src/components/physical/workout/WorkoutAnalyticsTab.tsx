import React from 'react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useAppPreferences } from '../../../contexts/AppPreferencesContext.tsx';
import { getLocalizedMuscleGroupLabel } from '../../../lib/workout/exerciseCatalog.ts';
import { EmptyBlock, Panel, ProgressBar, SectionTitle } from '../../ui/Primitives.tsx';

interface ExerciseAnalyticsData {
  points: Array<{ date: string; est1rm: number; topWeight: number; volume: number }>;
  bestWeight: number;
  best1rm: number;
  bestSetVol: number;
}

interface WorkoutAnalyticsTabProps {
  loggedExerciseNames: string[];
  selectedExercise: string;
  onSelectExercise: (name: string) => void;
  exerciseAnalytics: ExerciseAnalyticsData | null;
  weeklyMuscleSplit: Array<{ group: string; sets: number; percent: number }>;
  weightUnit: string;
  onStartEmptyWorkout: () => void;
}

export const WorkoutAnalyticsTab: React.FC<WorkoutAnalyticsTabProps> = ({
  loggedExerciseNames,
  selectedExercise,
  onSelectExercise,
  exerciseAnalytics,
  weeklyMuscleSplit,
  weightUnit,
  onStartEmptyWorkout,
}) => {
  const { language, t } = useAppPreferences();
  const wt = t.physical.workoutSuite;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <Panel className="lg:col-span-8 p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <SectionTitle title={wt.exerciseProgress} />
          {loggedExerciseNames.length > 0 && (
            <select
              value={selectedExercise}
              onChange={(e) => onSelectExercise(e.target.value)}
              aria-label={wt.selectExercise}
              className="min-h-[44px] px-3 py-2 text-sm border border-[var(--pe-input-border)] rounded-xl"
            >
              {loggedExerciseNames.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          )}
        </div>

        {exerciseAnalytics && exerciseAnalytics.points.length > 0 ? (
          <>
            <div className="grid grid-cols-3 gap-3">
              <div className="p-3.5 rounded-xl bg-[var(--pe-inset)] border border-[var(--pe-border)]">
                <div className="text-[11px] text-[var(--pe-text-muted)]">{wt.bestWeight}</div>
                <div className="font-mono text-lg font-bold text-[var(--pe-text)] tabular-nums mt-0.5">
                  {exerciseAnalytics.bestWeight} {weightUnit}
                </div>
              </div>
              <div className="p-3.5 rounded-xl bg-[var(--pe-inset)] border border-[var(--pe-border)]">
                <div className="text-[11px] text-[var(--pe-text-muted)]">{wt.best1rm}</div>
                <div className="font-mono text-lg font-bold text-[var(--pe-accent-teal)] tabular-nums mt-0.5">
                  {exerciseAnalytics.best1rm} {weightUnit}
                </div>
              </div>
              <div className="p-3.5 rounded-xl bg-[var(--pe-inset)] border border-[var(--pe-border)]">
                <div className="text-[11px] text-[var(--pe-text-muted)]">{wt.bestSetVolume}</div>
                <div className="font-mono text-lg font-bold text-[var(--pe-accent-amber)] tabular-nums mt-0.5">
                  {Math.round(exerciseAnalytics.bestSetVol)} {weightUnit}
                </div>
              </div>
            </div>

            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={exerciseAnalytics.points}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--pe-chart-grid)" />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: 'var(--pe-chart-tick)' }} />
                  <YAxis tick={{ fontSize: 11, fill: 'var(--pe-chart-tick)' }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'var(--pe-chart-tooltip-bg)',
                      borderColor: 'var(--pe-chart-tooltip-border)',
                      color: 'var(--pe-chart-tooltip-text)',
                      borderRadius: '12px',
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="est1rm"
                    name={`${wt.est1rm} (${weightUnit})`}
                    stroke="var(--pe-accent-teal)"
                    strokeWidth={2.5}
                  />
                  <Line
                    type="monotone"
                    dataKey="topWeight"
                    name={`${wt.weight} (${weightUnit})`}
                    stroke="var(--pe-accent-amber)"
                    strokeWidth={2}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </>
        ) : (
          <EmptyBlock
            title={wt.analyticsTab}
            description={wt.noWorkoutsYet}
            actionLabel={wt.startEmpty}
            onAction={onStartEmptyWorkout}
          />
        )}
      </Panel>

      <Panel className="lg:col-span-4 p-5 sm:p-6 space-y-4">
        <SectionTitle title={wt.weeklyMuscleSplit} />
        <div className="space-y-3">
          {weeklyMuscleSplit.map((m) => (
            <div key={m.group} className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="font-medium text-[var(--pe-text)]">
                  {getLocalizedMuscleGroupLabel(m.group, language)}
                </span>
                <span className="font-mono text-[var(--pe-text-muted)] tabular-nums">
                  {m.sets} {wt.setsLabel}
                </span>
              </div>
              <ProgressBar
                percent={m.percent}
                colorHex={m.sets > 0 ? 'var(--pe-accent-teal)' : 'var(--pe-border-strong)'}
              />
            </div>
          ))}
        </div>
      </Panel>
    </div>
  );
};
