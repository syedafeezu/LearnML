import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  Code2,
  ExternalLink,
  FileText,
  PlaySquare,
  Sigma,
  Square,
  X,
} from 'lucide-react';
import { formatShortDate } from '../utils/schedule';
import type { ScheduledModule } from '../utils/schedule';
import { MathBlock } from './MathBlock';
import { CodeBlock } from './CodeBlock';

type DrawerTab = 'syllabus' | 'code' | 'papers' | 'videos' | 'books';

interface StudyDrawerProps {
  scheduledModule: ScheduledModule | null;
  isOpen: boolean;
  onClose: () => void;
  isModuleCompleted: boolean;
  onToggleModuleComplete: (moduleId: string) => void;
  completedChecklist: Record<string, boolean>;
  onToggleChecklistItem: (itemId: string) => void;
  onNavigateModule: (direction: 'prev' | 'next') => void;
  hasPrev: boolean;
  hasNext: boolean;
}

const TABS: { id: DrawerTab; label: string; icon: React.ReactNode }[] = [
  { id: 'syllabus', label: 'Syllabus & Math', icon: <Sigma className="w-3.5 h-3.5" /> },
  { id: 'code', label: 'Code Snippets', icon: <Code2 className="w-3.5 h-3.5" /> },
  { id: 'papers', label: 'Research Papers', icon: <FileText className="w-3.5 h-3.5" /> },
  { id: 'videos', label: 'YouTube Lectures', icon: <PlaySquare className="w-3.5 h-3.5" /> },
  { id: 'books', label: 'Books & PDFs', icon: <BookOpen className="w-3.5 h-3.5" /> },
];

export const StudyDrawer: React.FC<StudyDrawerProps> = ({
  scheduledModule,
  isOpen,
  onClose,
  isModuleCompleted,
  onToggleModuleComplete,
  completedChecklist,
  onToggleChecklistItem,
  onNavigateModule,
  hasPrev,
  hasNext,
}) => {
  const [activeTab, setActiveTab] = useState<DrawerTab>('syllabus');

  useEffect(() => {
    setActiveTab('syllabus');
  }, [scheduledModule?.module.id]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const mod = scheduledModule?.module;

  return (
    <div
      className={`fixed inset-0 z-50 transition-opacity duration-200 ${
        isOpen ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
      }`}
      aria-hidden={!isOpen}
    >
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="absolute inset-0 bg-slate-900/30 backdrop-blur-[2px]"
      />

      {/* Slide-over Panel */}
      <aside
        className={`absolute right-0 top-0 bottom-0 w-full max-w-3xl bg-white shadow-2xl border-l border-slate-200 flex flex-col transform transition-transform duration-300 ease-out ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {mod && scheduledModule && (
          <>
            {/* Drawer Header */}
            <div className="px-6 py-4 border-b border-slate-200 bg-white">
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded-md bg-violet-100 text-violet-800">
                      Module {String(mod.number).padStart(2, '0')}
                    </span>
                    <span className="text-xs font-medium px-2 py-0.5 rounded-md bg-slate-100 text-slate-600">
                      {mod.category}
                    </span>
                    <span className="font-mono text-xs px-2 py-0.5 rounded-md bg-slate-100 text-slate-700">
                      {scheduledModule.hours} h &middot;{' '}
                      {formatShortDate(scheduledModule.startDate)} –{' '}
                      {formatShortDate(scheduledModule.endDate)}
                    </span>
                  </div>
                  <h2 className="text-lg sm:text-xl font-bold text-slate-900">
                    {mod.title}
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-600">
                    {mod.summary}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close Study Lab"
                  className="p-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Mark Module Complete Checkbox */}
              <div className="mt-4 flex items-center justify-between gap-3 pt-3 border-t border-slate-100">
                <label className="inline-flex items-center gap-2.5 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={isModuleCompleted}
                    onChange={() => onToggleModuleComplete(mod.id)}
                    className="w-4 h-4 rounded border-slate-300 text-violet-600 focus:ring-violet-500 cursor-pointer accent-violet-600"
                  />
                  <span className="text-sm font-semibold text-slate-800">
                    Mark Module Complete
                  </span>
                </label>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={!hasPrev}
                    onClick={() => onNavigateModule('prev')}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium border border-slate-200 text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                    Prev
                  </button>
                  <button
                    type="button"
                    disabled={!hasNext}
                    onClick={() => onNavigateModule('next')}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium border border-slate-200 text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                  >
                    Next
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* 5 Structured Tabs */}
              <nav className="mt-4 flex gap-1 overflow-x-auto thin-scrollbar pb-0.5">
                {TABS.map((tab) => {
                  const isActive = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-violet-600 text-white shadow-xs'
                          : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                      }`}
                    >
                      {tab.icon}
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </nav>
            </div>

            {/* Tab Body */}
            <div className="flex-1 overflow-y-auto thin-scrollbar p-6 bg-[#F8F9FA] space-y-6">
              {/* TAB 1: Syllabus & Math Foundations */}
              {activeTab === 'syllabus' && (
                <>
                  <div className="space-y-4">
                    <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500">
                      Week-by-Week Actionable Checklist
                    </h3>
                    <div className="space-y-3">
                      {mod.syllabus.map((week) => (
                        <div
                          key={week.week}
                          className="bg-white rounded-xl border border-slate-200 p-4 shadow-2xs"
                        >
                          <div className="flex items-center gap-2 mb-3">
                            <span className="font-mono text-[11px] font-semibold px-2 py-0.5 rounded bg-violet-50 text-violet-700 border border-violet-200">
                              {week.week}
                            </span>
                            <h4 className="text-sm font-semibold text-slate-900">
                              {week.title}
                            </h4>
                          </div>
                          <ul className="space-y-2.5">
                            {week.items.map((item) => {
                              const checked = Boolean(completedChecklist[item.id]);
                              return (
                                <li key={item.id}>
                                  <button
                                    type="button"
                                    onClick={() => onToggleChecklistItem(item.id)}
                                    className="w-full flex items-start gap-2.5 text-left group cursor-pointer"
                                  >
                                    {checked ? (
                                      <CheckSquare className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                                    ) : (
                                      <Square className="w-4 h-4 text-slate-300 group-hover:text-violet-500 mt-0.5 shrink-0" />
                                    )}
                                    <span
                                      className={`text-sm leading-snug ${
                                        checked
                                          ? 'text-slate-400 line-through'
                                          : 'text-slate-700'
                                      }`}
                                    >
                                      {item.text}
                                    </span>
                                  </button>
                                </li>
                              );
                            })}
                          </ul>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-4">
                    <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500">
                      In-Depth Math &amp; Stats Foundations
                    </h3>
                    <div className="space-y-3">
                      {mod.mathConcepts.map((concept) => (
                        <div
                          key={concept.name}
                          className="bg-white rounded-xl border border-slate-200 p-4 shadow-2xs space-y-2"
                        >
                          <h4 className="text-sm font-semibold text-slate-900">
                            {concept.name}
                          </h4>
                          <p className="text-xs sm:text-sm text-slate-600">
                            {concept.description}
                          </p>
                          <div className="bg-[#F8F9FA] border border-slate-200/80 rounded-lg px-4 py-2.5 text-slate-900">
                            <MathBlock latex={concept.formulaLatex} />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}

              {/* TAB 2: From-Scratch Code Snippets */}
              {activeTab === 'code' && (
                <div className="space-y-4">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500">
                    Production-Grade Python &amp; PyTorch Implementations
                  </h3>
                  {mod.codeSnippets.map((snip) => (
                    <CodeBlock
                      key={snip.title}
                      title={snip.title}
                      description={snip.description}
                      language={snip.language}
                      code={snip.code}
                    />
                  ))}
                </div>
              )}

              {/* TAB 3: Foundational Research Papers */}
              {activeTab === 'papers' && (
                <div className="space-y-4">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500">
                    Must-Read arXiv Papers
                  </h3>
                  <div className="space-y-3">
                    {mod.papers.map((paper) => (
                      <div
                        key={paper.title}
                        className="bg-white rounded-xl border border-slate-200 p-4 shadow-2xs space-y-2"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <a
                            href={paper.arxivUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="text-sm font-semibold text-violet-700 hover:text-violet-900 hover:underline inline-flex items-center gap-1.5"
                          >
                            <span>{paper.title}</span>
                            <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                          </a>
                          <span className="font-mono text-[11px] font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-700 shrink-0">
                            {paper.year}
                          </span>
                        </div>
                        <p className="text-xs font-medium text-slate-500">
                          {paper.authors}
                        </p>
                        <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                          {paper.takeaway}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 4: YouTube Lectures & Playlists */}
              {activeTab === 'videos' && (
                <div className="space-y-4">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500">
                    Curated YouTube Lectures &amp; Deep Dives
                  </h3>
                  <div className="space-y-3">
                    {mod.videos.map((video) => (
                      <a
                        key={video.title}
                        href={video.url}
                        target="_blank"
                        rel="noreferrer"
                        className="block bg-white rounded-xl border border-slate-200 p-4 shadow-2xs hover:border-violet-300 hover:shadow-xs transition-all"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="space-y-1">
                            <h4 className="text-sm font-semibold text-slate-900 flex items-center gap-1.5">
                              <span>{video.title}</span>
                              <ExternalLink className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                            </h4>
                            <p className="text-xs text-slate-500">
                              Creator:{' '}
                              <span className="font-medium text-slate-700">
                                {video.creator}
                              </span>
                            </p>
                          </div>
                          <span className="font-mono text-[11px] font-medium px-2 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-200 shrink-0">
                            {video.duration}
                          </span>
                        </div>
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 5: Free Books, Cheat Sheets & PDFs */}
              {activeTab === 'books' && (
                <div className="space-y-4">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500">
                    Open-Access Books, PDFs &amp; Reference Guides
                  </h3>
                  <div className="space-y-3">
                    {mod.books.map((book) => (
                      <a
                        key={book.title}
                        href={book.url}
                        target="_blank"
                        rel="noreferrer"
                        className="block bg-white rounded-xl border border-slate-200 p-4 shadow-2xs hover:border-violet-300 hover:shadow-xs transition-all space-y-1.5"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <h4 className="text-sm font-semibold text-violet-700 hover:underline flex items-center gap-1.5">
                            <span>{book.title}</span>
                            <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                          </h4>
                          <span className="font-mono text-[11px] font-medium px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 shrink-0">
                            {book.type}
                          </span>
                        </div>
                        <p className="text-xs font-medium text-slate-500">
                          {book.authorOrSource}
                        </p>
                        <p className="text-xs sm:text-sm text-slate-700">
                          {book.description}
                        </p>
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </aside>
    </div>
  );
};
