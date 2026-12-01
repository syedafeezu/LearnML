import React from 'react';
import {
  Calendar,
  Clock,
  Download,
  GraduationCap,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { EXPERIENCE_LEVEL_OPTIONS } from '../types/curriculum';
import type { ExperienceLevel } from '../types/curriculum';
import { formatMonthYear } from '../utils/schedule';

interface TopControlBarProps {
  hoursPerWeek: number;
  onHoursPerWeekChange: (value: number) => void;
  experienceLevel: ExperienceLevel;
  onExperienceLevelChange: (level: ExperienceLevel) => void;
  searchQuery: string;
  onSearchQueryChange: (q: string) => void;
  estimatedFinishDate: Date;
  totalHours: number;
  completedHours: number;
  completedModulesCount: number;
  totalModulesCount: number;
  onExportMarkdown: () => void;
}

export const TopControlBar: React.FC<TopControlBarProps> = ({
  hoursPerWeek,
  onHoursPerWeekChange,
  experienceLevel,
  onExperienceLevelChange,
  searchQuery,
  onSearchQueryChange,
  estimatedFinishDate,
  totalHours,
  completedHours,
  completedModulesCount,
  totalModulesCount,
  onExportMarkdown,
}) => {
  const progressPct =
    totalHours > 0 ? Math.round((completedHours / totalHours) * 100) : 0;
  const sliderPct = ((hoursPerWeek - 1) / (50 - 1)) * 100;

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200">
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 py-4 space-y-4">
        {/* Row 1: Title, Progress Bar & Export */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-4 sm:gap-6">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-violet-600 text-white flex items-center justify-center shadow-xs">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 leading-none">
                  ML engineer study plan
                </h1>
                <p className="text-xs text-slate-500 mt-1">
                  ML Engineer Mastery &amp; Study Plan &middot; 12-Module Interactive Roadmap
                </p>
              </div>
            </div>

            {/* Overall Completion Progress Bar */}
            <div className="flex items-center gap-3 bg-[#F8F9FA] border border-slate-200 rounded-xl px-3.5 py-2 min-w-[260px] sm:min-w-[300px]">
              <div className="flex-1">
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="font-medium text-slate-700">
                    Overall Progress
                  </span>
                  <span className="font-mono font-semibold text-violet-700">
                    {progressPct}% ({completedModulesCount}/{totalModulesCount})
                  </span>
                </div>
                <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-violet-600 rounded-full transition-all duration-300"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>
              <span className="font-mono text-[11px] text-slate-500 border-l border-slate-200 pl-3">
                {completedHours}/{totalHours} h
              </span>
            </div>
          </div>

          {/* Export Plan as Markdown */}
          <div className="flex items-center gap-2.5 self-start lg:self-auto">
            <button
              type="button"
              onClick={onExportMarkdown}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium bg-slate-900 text-white hover:bg-slate-800 transition-colors shadow-xs cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Export Plan as Markdown</span>
            </button>
          </div>
        </div>

        {/* Row 2: Controls (Hours/week slider, Experience Level, Search) */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center pt-1">
          {/* Weekly Hours Slider */}
          <div className="md:col-span-5 flex flex-col sm:flex-row sm:items-center gap-3 bg-[#F8F9FA] border border-slate-200 rounded-xl px-3.5 py-2.5">
            <div className="flex items-center justify-between sm:justify-start gap-2 shrink-0">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                <Clock className="w-3.5 h-3.5 text-violet-600" />
                <label htmlFor="hours-slider">Hours/week</label>
              </div>
              <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded-md bg-violet-100 text-violet-800 border border-violet-200">
                {hoursPerWeek} h
              </span>
            </div>

            <input
              id="hours-slider"
              type="range"
              min={1}
              max={50}
              value={hoursPerWeek}
              onChange={(e) => onHoursPerWeekChange(Number(e.target.value))}
              className="purple-slider flex-1 w-full cursor-pointer"
              style={{
                background: `linear-gradient(to right, #7C3AED 0%, #7C3AED ${sliderPct}%, #E2E8F0 ${sliderPct}%, #E2E8F0 100%)`,
              }}
            />

            <div className="flex items-center gap-1.5 text-xs font-medium text-slate-700 shrink-0 bg-white px-2.5 py-1 rounded-lg border border-slate-200">
              <Calendar className="w-3.5 h-3.5 text-rose-500" />
              <span>
                Estimated finish:{' '}
                <strong className="font-semibold text-slate-900">
                  {formatMonthYear(estimatedFinishDate)}
                </strong>
              </span>
            </div>
          </div>

          {/* Experience Level Dropdown */}
          <div className="md:col-span-4 flex items-center gap-2 bg-[#F8F9FA] border border-slate-200 rounded-xl px-3 py-2">
            <GraduationCap className="w-4 h-4 text-violet-600 shrink-0" />
            <select
              aria-label="Experience Level"
              value={experienceLevel}
              onChange={(e) =>
                onExperienceLevelChange(e.target.value as ExperienceLevel)
              }
              className="w-full bg-transparent text-xs sm:text-sm font-medium text-slate-800 focus:outline-none cursor-pointer"
            >
              {EXPERIENCE_LEVEL_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {/* Quick Search Bar */}
          <div className="md:col-span-3 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchQueryChange(e.target.value)}
              placeholder="Filter topic, math, or paper..."
              className="w-full pl-9 pr-8 py-2 bg-[#F8F9FA] border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-500/30 focus:border-violet-400 transition"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchQueryChange('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
