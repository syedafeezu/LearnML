import { useEffect, useMemo, useState } from 'react';
import { STUDY_MODULES } from './data/modules';
import { EXPERIENCE_LEVEL_OPTIONS } from './types/curriculum';
import type { ExperienceLevel } from './types/curriculum';
import {
  computeSchedule,
  exportPlanAsMarkdown,
} from './utils/schedule';
import { TopControlBar } from './components/TopControlBar';
import { GanttTimeline } from './components/GanttTimeline';
import { StudyDrawer } from './components/StudyDrawer';

const STORAGE_KEYS = {
  hoursPerWeek: 'ml_plan_hours_per_week',
  experienceLevel: 'ml_plan_experience_level',
  completedModules: 'ml_plan_completed_modules',
  completedChecklist: 'ml_plan_completed_checklist',
};

function readJsonStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function App() {
  const [hoursPerWeek, setHoursPerWeek] = useState<number>(() => {
    const saved = readJsonStorage<number>(STORAGE_KEYS.hoursPerWeek, 12);
    return Number.isFinite(saved) && saved >= 1 && saved <= 50 ? saved : 12;
  });

  const [experienceLevel, setExperienceLevel] = useState<ExperienceLevel>(() =>
    readJsonStorage<ExperienceLevel>(
      STORAGE_KEYS.experienceLevel,
      'from_scratch'
    )
  );

  const [completedModules, setCompletedModules] = useState<
    Record<string, boolean>
  >(() => readJsonStorage<Record<string, boolean>>(STORAGE_KEYS.completedModules, {}));

  const [completedChecklist, setCompletedChecklist] = useState<
    Record<string, boolean>
  >(() =>
    readJsonStorage<Record<string, boolean>>(STORAGE_KEYS.completedChecklist, {})
  );

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedModuleId, setSelectedModuleId] = useState<string | null>(null);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.hoursPerWeek, JSON.stringify(hoursPerWeek));
  }, [hoursPerWeek]);

  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEYS.experienceLevel,
      JSON.stringify(experienceLevel)
    );
  }, [experienceLevel]);

  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEYS.completedModules,
      JSON.stringify(completedModules)
    );
  }, [completedModules]);

  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEYS.completedChecklist,
      JSON.stringify(completedChecklist)
    );
  }, [completedChecklist]);

  // Compute full sequential schedule across all 12 modules
  const fullSchedule = useMemo(
    () => computeSchedule(STUDY_MODULES, hoursPerWeek, experienceLevel),
    [hoursPerWeek, experienceLevel]
  );

  // Filter scheduled modules by search query (topic, category, math concept, or paper title)
  const filteredScheduled = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return fullSchedule.scheduled;
    return fullSchedule.scheduled.filter(({ module: mod }) => {
      if (
        mod.title.toLowerCase().includes(q) ||
        mod.category.toLowerCase().includes(q) ||
        mod.summary.toLowerCase().includes(q)
      ) {
        return true;
      }
      if (
        mod.mathConcepts.some(
          (m) =>
            m.name.toLowerCase().includes(q) ||
            m.description.toLowerCase().includes(q)
        )
      ) {
        return true;
      }
      if (mod.papers.some((p) => p.title.toLowerCase().includes(q))) {
        return true;
      }
      if (
        mod.syllabus.some(
          (w) =>
            w.title.toLowerCase().includes(q) ||
            w.items.some((i) => i.text.toLowerCase().includes(q))
        )
      ) {
        return true;
      }
      return false;
    });
  }, [fullSchedule.scheduled, searchQuery]);

  const completedHours = useMemo(
    () =>
      fullSchedule.scheduled.reduce(
        (acc, item) =>
          completedModules[item.module.id] ? acc + item.hours : acc,
        0
      ),
    [fullSchedule.scheduled, completedModules]
  );

  const completedModulesCount = useMemo(
    () =>
      STUDY_MODULES.filter((m) => Boolean(completedModules[m.id])).length,
    [completedModules]
  );

  const selectedScheduled = useMemo(
    () =>
      fullSchedule.scheduled.find((s) => s.module.id === selectedModuleId) ??
      null,
    [fullSchedule.scheduled, selectedModuleId]
  );

  const selectedIndex = useMemo(
    () =>
      filteredScheduled.findIndex((s) => s.module.id === selectedModuleId),
    [filteredScheduled, selectedModuleId]
  );

  const handleToggleModuleComplete = (moduleId: string) => {
    setCompletedModules((prev) => ({
      ...prev,
      [moduleId]: !prev[moduleId],
    }));
  };

  const handleToggleChecklistItem = (itemId: string) => {
    setCompletedChecklist((prev) => ({
      ...prev,
      [itemId]: !prev[itemId],
    }));
  };

  const handleNavigateModule = (direction: 'prev' | 'next') => {
    if (selectedIndex < 0) return;
    const nextIdx =
      direction === 'prev' ? selectedIndex - 1 : selectedIndex + 1;
    if (nextIdx >= 0 && nextIdx < filteredScheduled.length) {
      setSelectedModuleId(filteredScheduled[nextIdx].module.id);
    }
  };

  const handleExportMarkdown = () => {
    const levelLabel =
      EXPERIENCE_LEVEL_OPTIONS.find((o) => o.value === experienceLevel)
        ?.label ?? experienceLevel;
    const md = exportPlanAsMarkdown(
      fullSchedule.scheduled,
      hoursPerWeek,
      levelLabel,
      fullSchedule.estimatedFinishDate,
      completedModules,
      completedChecklist
    );
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'ml-engineer-study-plan.md';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const activeTrackDescription =
    EXPERIENCE_LEVEL_OPTIONS.find((o) => o.value === experienceLevel)
      ?.description ?? '';

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-slate-900 flex flex-col">
      <TopControlBar
        hoursPerWeek={hoursPerWeek}
        onHoursPerWeekChange={setHoursPerWeek}
        experienceLevel={experienceLevel}
        onExperienceLevelChange={setExperienceLevel}
        searchQuery={searchQuery}
        onSearchQueryChange={setSearchQuery}
        estimatedFinishDate={fullSchedule.estimatedFinishDate}
        totalHours={fullSchedule.totalHours}
        completedHours={completedHours}
        completedModulesCount={completedModulesCount}
        totalModulesCount={STUDY_MODULES.length}
        onExportMarkdown={handleExportMarkdown}
      />

      <main className="flex-1 max-w-[1600px] w-full mx-auto px-4 sm:px-6 py-6 space-y-4">
        {/* Subtle Track Info Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 px-1">
          <span>{activeTrackDescription}</span>
          <span className="font-mono text-slate-500">
            Total Curriculum: {fullSchedule.totalHours} h (
            {Math.ceil(fullSchedule.totalHours / hoursPerWeek)} weeks at{' '}
            {hoursPerWeek} h/wk)
          </span>
        </div>

        <GanttTimeline
          scheduledModules={filteredScheduled}
          months={fullSchedule.months}
          todayOffsetFromGridStart={fullSchedule.todayOffsetFromGridStart}
          completedModules={completedModules}
          selectedModuleId={selectedModuleId}
          onSelectModule={setSelectedModuleId}
          totalFilteredCount={filteredScheduled.length}
        />
      </main>

      <StudyDrawer
        scheduledModule={selectedScheduled}
        isOpen={selectedModuleId !== null}
        onClose={() => setSelectedModuleId(null)}
        isModuleCompleted={
          selectedModuleId ? Boolean(completedModules[selectedModuleId]) : false
        }
        onToggleModuleComplete={handleToggleModuleComplete}
        completedChecklist={completedChecklist}
        onToggleChecklistItem={handleToggleChecklistItem}
        onNavigateModule={handleNavigateModule}
        hasPrev={selectedIndex > 0}
        hasNext={
          selectedIndex >= 0 && selectedIndex < filteredScheduled.length - 1
        }
      />
    </div>
  );
}

export default App;
