import type { ExperienceLevel, StudyModule } from '../types/curriculum';

export interface ScheduledModule {
  module: StudyModule;
  hours: number;
  startDayOffset: number; // days from today
  endDayOffset: number;
  durationDays: number;
  startDate: Date;
  endDate: Date;
}

export interface MonthBucket {
  key: string;
  label: string;
  startDayOffset: number;
  daysCount: number;
}

const MS_PER_DAY = 1000 * 60 * 60 * 24;

export function addDays(base: Date, days: number): Date {
  return new Date(base.getTime() + days * MS_PER_DAY);
}

export function formatShortDate(date: Date): string {
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatMonthYear(date: Date): string {
  return date.toLocaleDateString('en-US', {
    month: 'short',
    year: 'numeric',
  });
}

export function computeSchedule(
  modules: StudyModule[],
  hoursPerWeek: number,
  experienceLevel: ExperienceLevel,
  referenceDate: Date = new Date()
): {
  scheduled: ScheduledModule[];
  totalHours: number;
  totalDays: number;
  estimatedFinishDate: Date;
  months: MonthBucket[];
  todayOffsetFromGridStart: number;
} {
  const safeHoursPerWeek = Math.max(1, hoursPerWeek);
  const startOfToday = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate()
  );

  // Grid starts at the 1st of the current month so monthly headers align cleanly
  const gridStart = new Date(
    startOfToday.getFullYear(),
    startOfToday.getMonth(),
    1
  );
  const todayOffsetFromGridStart =
    (startOfToday.getTime() - gridStart.getTime()) / MS_PER_DAY;

  let cursorDays = 0;
  let totalHours = 0;

  const scheduled: ScheduledModule[] = modules.map((mod) => {
    const hours = mod.hoursByLevel[experienceLevel];
    totalHours += hours;
    const durationDays = Math.max(1, (hours / safeHoursPerWeek) * 7);
    const startDayOffset = cursorDays;
    const endDayOffset = cursorDays + durationDays;
    const startDate = addDays(startOfToday, startDayOffset);
    const endDate = addDays(startOfToday, endDayOffset);
    cursorDays = endDayOffset;

    return {
      module: mod,
      hours,
      startDayOffset,
      endDayOffset,
      durationDays,
      startDate,
      endDate,
    };
  });

  const estimatedFinishDate = addDays(startOfToday, cursorDays);

  // Build month buckets from gridStart through at least 1 month after estimatedFinishDate
  const months: MonthBucket[] = [];
  let curYear = gridStart.getFullYear();
  let curMonth = gridStart.getMonth();
  const minEndTime = addDays(estimatedFinishDate, 32).getTime();

  // Safety cap of 120 months (10 years) in case hoursPerWeek = 1
  for (let i = 0; i < 120; i++) {
    const mStart = new Date(curYear, curMonth, 1);
    const mNext = new Date(curYear, curMonth + 1, 1);
    const daysCount = Math.round((mNext.getTime() - mStart.getTime()) / MS_PER_DAY);
    const startDayOffset = Math.round(
      (mStart.getTime() - gridStart.getTime()) / MS_PER_DAY
    );

    months.push({
      key: `${curYear}-${curMonth + 1}`,
      label: mStart.toLocaleDateString('en-US', {
        month: 'short',
        year: 'numeric',
      }),
      startDayOffset,
      daysCount,
    });

    if (mNext.getTime() > minEndTime && months.length >= 6) {
      break;
    }

    curMonth += 1;
    if (curMonth > 11) {
      curMonth = 0;
      curYear += 1;
    }
  }

  return {
    scheduled,
    totalHours,
    totalDays: cursorDays,
    estimatedFinishDate,
    months,
    todayOffsetFromGridStart,
  };
}

export function exportPlanAsMarkdown(
  scheduled: ScheduledModule[],
  hoursPerWeek: number,
  experienceLevelLabel: string,
  estimatedFinishDate: Date,
  completedModules: Record<string, boolean>,
  completedChecklist: Record<string, boolean>
): string {
  const totalHours = scheduled.reduce((acc, s) => acc + s.hours, 0);
  const doneHours = scheduled.reduce(
    (acc, s) => (completedModules[s.module.id] ? acc + s.hours : acc),
    0
  );

  const lines: string[] = [
    '# ML Engineer Mastery & Study Plan',
    '',
    `- **Track**: ${experienceLevelLabel}`,
    `- **Pace**: ${hoursPerWeek} hours/week`,
    `- **Total Hours**: ${totalHours} h (${doneHours} h completed)`,
    `- **Estimated Finish**: ${formatMonthYear(estimatedFinishDate)}`,
    '',
    '---',
    '',
  ];

  for (const item of scheduled) {
    const m = item.module;
    const isDone = Boolean(completedModules[m.id]);
    lines.push(
      `## ${isDone ? '[x]' : '[ ]'} Module ${m.number}: ${m.title} (${item.hours} h)`
    );
    lines.push(
      `*Schedule*: ${formatShortDate(item.startDate)} → ${formatShortDate(item.endDate)} | *Category*: ${m.category}`
    );
    lines.push('');
    lines.push(m.summary);
    lines.push('');

    lines.push('### Syllabus Checklist');
    for (const week of m.syllabus) {
      lines.push(`**${week.week}: ${week.title}**`);
      for (const task of week.items) {
        const checked = completedChecklist[task.id] ? 'x' : ' ';
        lines.push(`- [${checked}] ${task.text}`);
      }
      lines.push('');
    }

    lines.push('### Math Foundations');
    for (const math of m.mathConcepts) {
      lines.push(`- **${math.name}**: ${math.description}`);
      lines.push(`  $$${math.formulaLatex}$$`);
    }
    lines.push('');

    lines.push('### Code Snippets');
    for (const snip of m.codeSnippets) {
      lines.push(`#### ${snip.title}`);
      lines.push(snip.description);
      lines.push('```' + snip.language);
      lines.push(snip.code);
      lines.push('```');
      lines.push('');
    }

    lines.push('### Foundational Research Papers');
    for (const p of m.papers) {
      lines.push(`- [${p.title}](${p.arxivUrl}) (${p.authors}, ${p.year}) — ${p.takeaway}`);
    }
    lines.push('');

    lines.push('### YouTube Lectures & Playlists');
    for (const v of m.videos) {
      lines.push(`- [${v.title}](${v.url}) — ${v.creator} (${v.duration})`);
    }
    lines.push('');

    lines.push('### Free Books, Cheat Sheets & PDFs');
    for (const b of m.books) {
      lines.push(`- [${b.title}](${b.url}) (${b.type} — ${b.authorOrSource}): ${b.description}`);
    }
    lines.push('');
    lines.push('---');
    lines.push('');
  }

  return lines.join('\n');
}
