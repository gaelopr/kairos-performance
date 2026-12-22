import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Eye,
  EyeOff,
  GripVertical,
  RotateCcw,
} from 'lucide-react';
import {
  DASHBOARD_ZONES,
  type DashboardPresetId,
  getDashboardPresetLayout,
  getWidgetsForZone,
  moveWidgetToTarget,
  moveWidgetWithinZone,
  setWidgetVisibility,
  setWidgetZone,
} from '../../lib/dashboard/widgets.ts';
import type { CoreTranslations } from '../../lib/i18n/bundles/core.ts';
import type {
  DashboardLayoutConfig,
  DashboardWidgetConfig,
  DashboardWidgetId,
  DashboardWidgetZone,
} from '../../types/domain.ts';
import { Panel } from '../ui/Primitives.tsx';

interface DashboardCustomizerPanelProps {
  layout: DashboardLayoutConfig;
  copy: CoreTranslations['dashboard']['customizer'];
  saving: boolean;
  onChangeLayout: (next: DashboardLayoutConfig) => void;
  onClose: () => void;
}

export const DashboardCustomizerPanel: React.FC<DashboardCustomizerPanelProps> = ({
  layout,
  copy,
  saving,
  onChangeLayout,
  onClose,
}) => {
  const [draggedId, setDraggedId] = useState<DashboardWidgetId | null>(null);
  const [dragOverId, setDragOverId] = useState<DashboardWidgetId | null>(null);
  const [dragOverZone, setDragOverZone] = useState<DashboardWidgetZone | null>(null);

  const zoneLabel = (zone: DashboardWidgetZone): string => {
    if (zone === 'top') return copy.zoneTop;
    if (zone === 'main') return copy.zoneMain;
    return copy.zoneSidebar;
  };

  const handleApplyPreset = (presetId: DashboardPresetId) => {
    onChangeLayout(getDashboardPresetLayout(presetId));
  };

  const handleDropOnWidget = (targetWidget: DashboardWidgetConfig) => {
    if (!draggedId || draggedId === targetWidget.id) {
      setDraggedId(null);
      setDragOverId(null);
      setDragOverZone(null);
      return;
    }
    onChangeLayout(moveWidgetToTarget(layout, draggedId, targetWidget.zone, targetWidget.id));
    setDraggedId(null);
    setDragOverId(null);
    setDragOverZone(null);
  };

  const handleDropOnZoneEnd = (zone: DashboardWidgetZone) => {
    if (!draggedId) return;
    onChangeLayout(moveWidgetToTarget(layout, draggedId, zone, null));
    setDraggedId(null);
    setDragOverId(null);
    setDragOverZone(null);
  };

  return (
    <Panel className="p-5 sm:p-6 space-y-5">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="min-w-0">
          <h2 className="font-display text-base sm:text-lg font-semibold text-[var(--pe-text)]">
            {copy.panelTitle}
          </h2>
          <p className="text-xs sm:text-sm text-[var(--pe-text-muted)] mt-0.5">
            {copy.panelSubtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[var(--pe-inset)] border border-[var(--pe-border)] overflow-x-auto scrollbar-hide max-w-full">
            {(
              [
                { id: 'balanced', label: copy.presetBalanced },
                { id: 'focus_first', label: copy.presetFocus },
                { id: 'minimal', label: copy.presetMinimal },
              ] as Array<{ id: DashboardPresetId; label: string }>
            ).map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => handleApplyPreset(preset.id)}
                className="min-h-[44px] sm:min-h-[36px] px-3 py-1.5 rounded-md text-xs font-medium text-[var(--pe-text-secondary)] hover:text-[var(--pe-text)] hover:bg-[var(--pe-surface)] transition-colors whitespace-nowrap"
              >
                {preset.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => handleApplyPreset('balanced')}
            className="min-h-[44px] sm:min-h-[40px] px-3 py-2 rounded-lg border border-[var(--pe-border)] bg-[var(--pe-inset)] text-xs font-medium text-[var(--pe-text-secondary)] hover:text-[var(--pe-text)] inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{copy.resetBtn}</span>
          </button>

          <button
            type="button"
            disabled={saving}
            onClick={onClose}
            className="min-h-[44px] sm:min-h-[40px] px-4 py-2 rounded-lg bg-teal-deep text-white hover:bg-[#0A634D] dark:bg-teal-muted dark:text-navy text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap disabled:opacity-60"
          >
            <Check className="w-3.5 h-3.5" />
            <span>{copy.doneBtn}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 pt-4 border-t border-[var(--pe-border)]">
        {DASHBOARD_ZONES.map((zone) => {
          const zoneWidgets = getWidgetsForZone(layout, zone, { includeHidden: true });
          const isZoneDropTarget = dragOverZone === zone && dragOverId === null;
          return (
            <div
              key={zone}
              onDragOver={(e) => {
                e.preventDefault();
                if (draggedId) {
                  setDragOverZone(zone);
                }
              }}
              onDrop={(e) => {
                e.preventDefault();
                handleDropOnZoneEnd(zone);
              }}
              className={`space-y-2 rounded-xl p-3 transition-colors ${
                isZoneDropTarget
                  ? 'bg-[var(--pe-control)] ring-1 ring-[var(--pe-accent-teal)]'
                  : 'bg-[var(--pe-inset)]/60'
              }`}
            >
              <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-[var(--pe-border)]">
                <span className="text-xs font-semibold text-[var(--pe-text)]">
                  {zoneLabel(zone)}
                </span>
                <span className="text-[11px] font-mono tabular-nums text-[var(--pe-text-muted)]">
                  {zoneWidgets.filter((w) => w.visible).length}/{zoneWidgets.length}
                </span>
              </div>

              {zoneWidgets.length === 0 ? (
                <div className="py-6 text-center text-xs text-[var(--pe-text-muted)]">
                  —
                </div>
              ) : (
                <div className="divide-y divide-[var(--pe-border)]">
                  {zoneWidgets.map((widget, idx) => {
                    const meta = copy.widgets[widget.id];
                    const isDragged = draggedId === widget.id;
                    const isOver = dragOverId === widget.id;
                    return (
                      <div
                        key={widget.id}
                        draggable
                        onDragStart={(e) => {
                          setDraggedId(widget.id);
                          e.dataTransfer.effectAllowed = 'move';
                          e.dataTransfer.setData('text/plain', widget.id);
                        }}
                        onDragOver={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          if (draggedId && draggedId !== widget.id) {
                            setDragOverId(widget.id);
                            setDragOverZone(zone);
                          }
                        }}
                        onDrop={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          handleDropOnWidget(widget);
                        }}
                        onDragEnd={() => {
                          setDraggedId(null);
                          setDragOverId(null);
                          setDragOverZone(null);
                        }}
                        className={`py-2.5 flex flex-col gap-2 transition-opacity ${
                          isDragged ? 'opacity-45' : ''
                        } ${
                          isOver ? 'border-t-2 border-t-[var(--pe-accent-teal)]' : ''
                        } ${!widget.visible ? 'opacity-65' : ''}`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-start gap-2 min-w-0">
                            <span
                              aria-label={copy.dragHandleAria}
                              className="mt-0.5 text-[var(--pe-text-muted)] cursor-grab active:cursor-grabbing shrink-0"
                            >
                              <GripVertical className="w-4 h-4" />
                            </span>
                            <div className="min-w-0">
                              <div className="text-xs font-medium text-[var(--pe-text)] truncate">
                                {meta.title}
                              </div>
                              <div className="text-[11px] text-[var(--pe-text-muted)] truncate">
                                {meta.desc}
                              </div>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() =>
                              onChangeLayout(
                                setWidgetVisibility(layout, widget.id, !widget.visible)
                              )
                            }
                            aria-label={widget.visible ? copy.hideAria : copy.showAria}
                            title={widget.visible ? copy.hideAria : copy.showAria}
                            className={`min-w-[44px] min-h-[44px] sm:min-w-[40px] sm:min-h-[40px] inline-flex items-center justify-center rounded-lg transition-colors shrink-0 ${
                              widget.visible
                                ? 'text-[var(--pe-accent-teal)] hover:bg-[var(--pe-control)]'
                                : 'text-[var(--pe-text-muted)] hover:text-[var(--pe-text)] hover:bg-[var(--pe-control)]'
                            }`}
                          >
                            {widget.visible ? (
                              <Eye className="w-4 h-4" />
                            ) : (
                              <EyeOff className="w-4 h-4" />
                            )}
                          </button>
                        </div>

                        <div className="flex items-center justify-between gap-2 pl-6">
                          <select
                            aria-label={`${meta.title} ${zoneLabel(widget.zone)}`}
                            value={widget.zone}
                            onChange={(e) =>
                              onChangeLayout(
                                setWidgetZone(
                                  layout,
                                  widget.id,
                                  e.target.value as DashboardWidgetZone
                                )
                              )
                            }
                            className="min-h-[44px] sm:min-h-[36px] px-2 py-1 text-[11px] rounded-md border border-[var(--pe-input-border)] bg-[var(--pe-input-bg)] text-[var(--pe-text)]"
                          >
                            <option value="top">{copy.zoneTop}</option>
                            <option value="main">{copy.zoneMain}</option>
                            <option value="sidebar">{copy.zoneSidebar}</option>
                          </select>

                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              disabled={idx === 0}
                              onClick={() =>
                                onChangeLayout(moveWidgetWithinZone(layout, widget.id, 'up'))
                              }
                              aria-label={copy.moveUpAria}
                              title={copy.moveUpAria}
                              className="min-w-[44px] min-h-[44px] sm:min-w-[36px] sm:min-h-[36px] inline-flex items-center justify-center rounded-md text-[var(--pe-text-muted)] hover:text-[var(--pe-text)] hover:bg-[var(--pe-control)] disabled:opacity-30"
                            >
                              <ArrowUp className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              disabled={idx === zoneWidgets.length - 1}
                              onClick={() =>
                                onChangeLayout(moveWidgetWithinZone(layout, widget.id, 'down'))
                              }
                              aria-label={copy.moveDownAria}
                              title={copy.moveDownAria}
                              className="min-w-[44px] min-h-[44px] sm:min-w-[36px] sm:min-h-[36px] inline-flex items-center justify-center rounded-md text-[var(--pe-text-muted)] hover:text-[var(--pe-text)] hover:bg-[var(--pe-control)] disabled:opacity-30"
                            >
                              <ArrowDown className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </Panel>
  );
};
