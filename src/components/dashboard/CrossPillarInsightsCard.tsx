import React, { useMemo } from 'react';
import { ArrowUpRight, Compass, Minus, TrendingUp } from 'lucide-react';
import { useAppPreferences } from '../../contexts/AppPreferencesContext.tsx';
import { computeCrossPillarInsights } from '../../lib/calculations/crossPillarInsights.ts';
import type { BootstrapPayload, Pillar } from '../../types/domain.ts';
import { Panel, SectionTitle } from '../ui/Primitives.tsx';

interface CrossPillarInsightsCardProps {
  data: BootstrapPayload;
}

export const CrossPillarInsightsCard: React.FC<CrossPillarInsightsCardProps> = ({ data }) => {
  const { language, t } = useAppPreferences();
  const cp = t.core.dashboard.crossPillar;

  const insights = useMemo(
    () => computeCrossPillarInsights(data, new Date(), language),
    [data, language]
  );

  const pillarLabel = (p: Pillar) => {
    if (p === 'economic') return t.dailyHabits.economic;
    if (p === 'physical') return t.dailyHabits.physical;
    return t.dailyHabits.mental;
  };

  const renderTrendIcon = (trend: 'positive' | 'attention' | 'neutral') => {
    if (trend === 'positive') {
      return <TrendingUp className="w-4 h-4 text-teal-deep dark:text-teal-muted shrink-0" />;
    }
    if (trend === 'attention') {
      return <ArrowUpRight className="w-4 h-4 text-[#B45309] dark:text-[#FBBF24] shrink-0" />;
    }
    return <Minus className="w-4 h-4 text-[#6F6F6A] dark:text-gray-soft shrink-0" />;
  };

  return (
    <Panel className="p-5 sm:p-6 space-y-4">
      <SectionTitle title={cp.title} subtitle={cp.subtitle} />

      {insights.length === 0 ? (
        <div className="flex items-start gap-3 py-1">
          <Compass className="w-4 h-4 text-teal-deep dark:text-teal-muted shrink-0 mt-0.5" />
          <div className="space-y-1">
            <div className="text-sm font-medium text-[#161615] dark:text-ivory">{cp.emptyTitle}</div>
            <p className="text-xs text-[#6F6F6A] dark:text-gray-soft leading-relaxed">{cp.emptyDesc}</p>
          </div>
        </div>
      ) : (
        <div className="divide-y divide-[#E4E2DC] dark:divide-[#27272A]">
          {insights.map((item) => {
            const p1 = pillarLabel(item.pillars[0]);
            const p2 = pillarLabel(item.pillars[1]);
            const pillarText = item.pillars[0] === item.pillars[1] ? p1 : `${p1} · ${p2}`;
            return (
              <div key={item.id} className="py-3 first:pt-0 last:pb-0 flex items-start gap-3">
                <div className="mt-0.5">{renderTrendIcon(item.trend)}</div>
                <div className="min-w-0 flex-1 space-y-0.5">
                  <div className="text-xs text-[#6F6F6A] dark:text-gray-soft tabular-nums">
                    {pillarText} · {item.sampleDays}d
                  </div>
                  <div className="text-sm font-semibold text-[#161615] dark:text-ivory">
                    {item.headline}
                  </div>
                  <p className="text-xs text-[#5C5B56] dark:text-[#A1A1AA] tabular-nums">
                    {item.detail}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </Panel>
  );
};
