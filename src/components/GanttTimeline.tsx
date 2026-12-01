import React from 'react';
import { ArrowRight, CheckCircle2, Circle, Layers } from 'lucide-react';
import { formatShortDate } from '../utils/schedule';
import type { MonthBucket, ScheduledModule } from '../utils/schedule';

interface GanttTimelineProps {
  scheduledModules: ScheduledModule[];
  months: MonthBucket[];
  todayOffsetFromGridStart: number;
  completedModules: Record<string, boolean>;
  selectedModuleId: string | null;
  onSelectModule: (moduleId: string) => void;
  totalFilteredCount: number;
}

const PX_PER_DAY = 4.6;

export const GanttTimeline: React.FC<GanttTimelineProps> = ({
  scheduledModules,
  months,
  todayOffsetFromGridStart,
  completedModules,
  selectedModuleId,
  onSelectModule,
  totalFilteredCount,
}) => {
  const totalGridDays = months.reduce((acc, m) => acc + m.daysCount, 0);
  const gridWidthPx = Math.max(760, Math.round(totalGridDays * PX_PER_DAY));
  const todayPx = Math.round(todayOffsetFromGridStart * PX_PER_DAY);

  return (
    <section className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
      {/* Section Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 border-b border-slate-200 bg-slate-50/70">
        <div className="flex items-center gap-2">
          <Layers className="w-4 h-4 text-violet-600" />
          <h2 className="text-sm font-semibold text-slate-900">
            Curriculum Roadmap &amp; Interactive Gantt Timeline
          </h2>
          <span className="font-mono text-[11px] px-2 py-0.5 rounded-full bg-slate-200/70 text-slate-600">
            {totalFilteredCount} modules
          </span>
        </div>

        <span className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1 rounded-full bg-violet-50 text-violet-700 border border-violet-200">
          <span>Click any module to open Study Lab</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </span>
      </div>

      {scheduledModules.length === 0 ? (
        <div className="py-16 text-center px-4">
          <p className="text-sm font-medium text-slate-700">
            No modules match your search filter.
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Try searching for "SVD", "Attention", "LoRA", "vLLM", or "RAG".
          </p>
        </div>
      ) : (
        <div className="flex flex-col lg:flex-row">
          {/* Left Column: 12 Exhaustive Modules */}
          <div className="lg:w-[340px] xl:w-[370px] shrink-0 border-b lg:border-b-0 lg:border-r border-slate-200 bg-white">
            {/* Left Column Header */}
            <div className="h-11 px-4 flex items-center justify-between border-b border-slate-200 bg-slate-50/50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              <span>Module</span>
              <span>Duration</span>
            </div>

            <div className="divide-y divide-slate-100">
              {scheduledModules.map((item) => {
                const { module: mod, hours } = item;
                const isDone = Boolean(completedModules[mod.id]);
                const isSelected = selectedModuleId === mod.id;

                return (
                  <button
                    key={mod.id}
                    type="button"
                    onClick={() => onSelectModule(mod.id)}
                    className={`w-full h-14 px-4 flex items-center justify-between gap-2.5 text-left transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-violet-50/90'
                        : 'hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      {isDone ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      ) : (
                        <Circle className="w-4 h-4 text-slate-300 shrink-0" />
                      )}
                      <span className="font-mono text-[11px] text-slate-400 w-5 shrink-0">
                        {String(mod.number).padStart(2, '0')}
                      </span>
                      <span
                        className={`text-xs sm:text-[13px] font-medium truncate ${
                          isDone
                            ? 'text-slate-500 line-through decoration-slate-300'
                            : 'text-slate-800'
                        }`}
                        title={mod.title}
                      >
                        {mod.title}
                      </span>
                    </div>

                    <span className="font-mono text-[11px] font-medium px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 border border-slate-200/80 shrink-0">
                      {hours} h
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Area: Dynamic Monthly Gantt Grid */}
          <div className="flex-1 overflow-x-auto thin-scrollbar relative bg-[#FCFCFD]">
            <div style={{ width: `${gridWidthPx}px` }} className="relative">
              {/* Monthly Headers */}
              <div className="h-11 flex border-b border-slate-200 bg-slate-50/50">
                {months.map((m) => (
                  <div
                    key={m.key}
                    style={{ width: `${m.daysCount * PX_PER_DAY}px` }}
                    className="shrink-0 border-r border-slate-200/80 px-2.5 flex items-center text-[11px] font-semibold text-slate-600"
                  >
                    {m.label}
                  </div>
                ))}
              </div>

              {/* Vertical Month Gridlines */}
              <div className="absolute top-11 bottom-0 left-0 right-0 pointer-events-none flex">
                {months.map((m) => (
                  <div
                    key={`grid-${m.key}`}
                    style={{ width: `${m.daysCount * PX_PER_DAY}px` }}
                    className="shrink-0 border-r border-slate-100 h-full"
                  />
                ))}
              </div>

              {/* Vertical Red "Today" Marker */}
              <div
                style={{ left: `${todayPx}px` }}
                className="absolute top-0 bottom-0 z-20 pointer-events-none"
              >
                <div className="w-[2px] h-full bg-rose-500/80" />
                <span className="absolute top-1.5 -translate-x-1/2 px-1.5 py-0.5 rounded bg-rose-500 text-white font-mono text-[9px] font-semibold uppercase tracking-wide shadow-xs">
                  Today
                </span>
              </div>

              {/* Gantt Rows */}
              <div className="divide-y divide-slate-100 relative z-10">
                {scheduledModules.map((item) => {
                  const {
                    module: mod,
                    hours,
                    startDayOffset,
                    durationDays,
                    startDate,
                    endDate,
                  } = item;
                  const isDone = Boolean(completedModules[mod.id]);
                  const barLeft =
                    todayPx + Math.round(startDayOffset * PX_PER_DAY);
                  const barWidth = Math.max(
                    38,
                    Math.round(durationDays * PX_PER_DAY)
                  );

                  return (
                    <div
                      key={`bar-row-${mod.id}`}
                      className="h-14 relative flex items-center"
                    >
                      <button
                        type="button"
                        onClick={() => onSelectModule(mod.id)}
                        style={{
                          left: `${barLeft}px`,
                          width: `${barWidth}px`,
                        }}
                        title={`${mod.title} (${hours} h): ${formatShortDate(
                          startDate
                        )} → ${formatShortDate(endDate)}`}
                        className={`absolute h-9 rounded-lg border px-2.5 flex items-center justify-between gap-2 transition-all cursor-pointer shadow-2xs ${
                          mod.pastelClass
                        } ${mod.barBorderClass} ${mod.barTextClass} ${
                          isDone ? 'opacity-65' : 'opacity-100'
                        } hover:shadow-sm hover:-translate-y-px`}
                      >
                        <span className="font-mono text-[11px] font-semibold whitespace-nowrap">
                          {hours} h
                        </span>
                        {barWidth > 110 && (
                          <span className="text-[11px] font-medium truncate opacity-85">
                            {formatShortDate(startDate)} –{' '}
                            {formatShortDate(endDate)}
                          </span>
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
