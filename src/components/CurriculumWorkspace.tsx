import React, { useState, useEffect } from 'react';
import {
  CheckCircle2,
  Circle,
  Copy,
  Check,
  Play,
  Sparkles,
  Loader2,
  Terminal,
} from 'lucide-react';
import type { CourseModule, SkillLevel } from '../data/courseData';

type FilterLevel = 'all' | SkillLevel;

interface CurriculumWorkspaceProps {
  modules: CourseModule[];
  completedIds: number[];
  activeLessonId: number;
  onSelectLesson: (id: number) => void;
  onToggleComplete: (id: number) => void;
  onAskTutor: (mod: CourseModule) => void;
}

export const CurriculumWorkspace: React.FC<CurriculumWorkspaceProps> = ({
  modules,
  completedIds,
  activeLessonId,
  onSelectLesson,
  onToggleComplete,
  onAskTutor,
}) => {
  const [activeLevel, setActiveLevel] = useState<FilterLevel>('all');
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [runState, setRunState] = useState<'idle' | 'running' | 'passed'>('idle');
  const [runDurationMs, setRunDurationMs] = useState<number>(940);

  const filteredModules =
    activeLevel === 'all' ? modules : modules.filter((m) => m.level === activeLevel);

  const activeModule = modules.find((m) => m.id === activeLessonId) || modules[0];
  const isCompleted = completedIds.includes(activeModule.id);

  // Reset lab run status when switching active lesson
  useEffect(() => {
    setRunState('idle');
  }, [activeLessonId]);

  const handleLevelChange = (level: FilterLevel) => {
    setActiveLevel(level);
    if (level === 'all') return;
    const matchesCurrent = modules.some((m) => m.id === activeLessonId && m.level === level);
    if (!matchesCurrent) {
      const firstMatch = modules.find((m) => m.level === level);
      if (firstMatch) onSelectLesson(firstMatch.id);
    }
  };

  const handleCopyCode = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(activeModule.code).catch(() => {});
    }
    setCopiedId(activeModule.id);
    window.setTimeout(() => {
      setCopiedId((prev) => (prev === activeModule.id ? null : prev));
    }, 1400);
  };

  const handleRunLab = () => {
    if (runState === 'running') return;
    setRunState('running');
    const totalMs = activeModule.traceSteps.reduce((acc, step) => acc + step.durationMs, 0);
    window.setTimeout(() => {
      setRunDurationMs(totalMs);
      setRunState('passed');
    }, 450);
  };

  const levelTabs: { id: FilterLevel; label: string }[] = [
    { id: 'all', label: `All (${modules.length})` },
    { id: 'Basic', label: 'Basic' },
    { id: 'Intermediate', label: 'Intermediate' },
    { id: 'Advanced', label: 'Advanced' },
    { id: 'Expert', label: 'Expert' },
  ];

  const getLevelTextStyle = (level: SkillLevel) => {
    if (level === 'Expert') return 'text-light-primary font-semibold';
    if (level === 'Advanced') return 'text-light-on-surface-variant font-medium';
    return 'text-light-secondary font-medium';
  };

  return (
    <section
      id="course-curriculum"
      className="bg-light-surface-container-low border-t border-light-outline-variant"
    >
      <div className="max-w-7xl mx-auto px-gutter-lg py-section-lg flex flex-col gap-gutter-xl">
        {/* Level Filter Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-gutter-md">
          <div
            role="tablist"
            aria-label="Course skill levels"
            className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-light-surface-container border border-light-outline-variant"
          >
            {levelTabs.map((tab) => {
              const selected = activeLevel === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => handleLevelChange(tab.id)}
                  className={`px-3 py-1.5 sm:px-gutter-md sm:py-2 rounded-md font-label text-label-lg whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer ${
                    selected
                      ? 'bg-light-surface-container-lowest text-light-on-surface shadow-sm'
                      : 'text-light-on-surface-variant hover:text-light-on-surface'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
            Showing {filteredModules.length} of {modules.length} modules
          </span>
        </div>

        {/* Split Workspace: Module List (Left) + Interactive TypeScript Lab (Right) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
          {/* Left: Course Modules List */}
          <div className="lg:col-span-5 flex flex-col gap-gutter-sm">
            {filteredModules.map((mod) => {
              const selected = mod.id === activeModule.id;
              const done = completedIds.includes(mod.id);
              return (
                <button
                  key={mod.id}
                  type="button"
                  onClick={() => onSelectLesson(mod.id)}
                  aria-current={selected ? 'true' : undefined}
                  className={`w-full text-left flex items-center justify-between gap-gutter-sm p-gutter-md rounded-md bg-light-surface-container-lowest border transition-colors duration-150 cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary ${
                    selected
                      ? 'border-light-primary shadow-sm'
                      : 'border-light-outline-variant hover:border-light-secondary'
                  }`}
                >
                  <div className="flex items-center gap-gutter-md min-w-0 flex-1">
                    {done ? (
                      <CheckCircle2
                        className="w-5 h-5 shrink-0 text-light-secondary"
                        aria-label="Completed"
                      />
                    ) : (
                      <Circle
                        className="w-5 h-5 shrink-0 text-light-outline"
                        aria-label="Not completed"
                      />
                    )}
                    <div className="flex flex-col gap-gutter-xs min-w-0">
                      <span className="font-headline text-title-md text-light-on-surface truncate">
                        {mod.num}. {mod.title}
                      </span>
                      <span className="font-mono text-mono-sm text-light-on-surface-variant truncate tabular-nums">
                        {mod.file} · {mod.duration}
                      </span>
                    </div>
                  </div>
                  <span
                    className={`shrink-0 font-label text-label-md whitespace-nowrap ${getLevelTextStyle(
                      mod.level
                    )}`}
                  >
                    {mod.level}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Right: Active Lesson Lab & TypeScript Playground */}
          <div className="lg:col-span-7 flex flex-col gap-gutter-md lg:sticky lg:top-24">
            <article className="flex flex-col gap-gutter-md p-gutter-lg rounded-md bg-light-surface-container-lowest border border-light-outline-variant shadow-sm">
              <header className="flex flex-wrap items-start justify-between gap-gutter-md pb-gutter-md border-b border-light-outline-variant">
                <div className="flex flex-col gap-gutter-xs min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                    <span className={getLevelTextStyle(activeModule.level)}>
                      {activeModule.level}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{activeModule.duration}</span>
                    <span aria-hidden="true">·</span>
                    <span>Module {activeModule.num}</span>
                  </div>
                  <h2 className="font-headline text-headline-md text-light-on-surface text-balance">
                    {activeModule.title}
                  </h2>
                  <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                    {activeModule.summary}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onToggleComplete(activeModule.id)}
                  className={`shrink-0 inline-flex items-center gap-gutter-xs px-gutter-md py-2 rounded-lg font-label text-label-md whitespace-nowrap cursor-pointer transition-colors duration-150 border ${
                    isCompleted
                      ? 'bg-light-secondary-container text-light-on-secondary-container border-light-secondary/30'
                      : 'bg-light-surface-container text-light-on-surface border-light-outline-variant hover:bg-light-surface-container-high'
                  }`}
                >
                  {isCompleted ? (
                    <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <Circle className="w-4 h-4" aria-hidden="true" />
                  )}
                  <span>{isCompleted ? 'Completed' : 'Mark Complete'}</span>
                </button>
              </header>

              {/* Key Engineering Takeaways */}
              <div className="flex flex-col gap-gutter-xs p-gutter-md rounded-md bg-light-surface-container-low border border-light-outline-variant">
                <span className="font-label text-label-md text-light-primary">
                  What You Will Master
                </span>
                <ul className="flex flex-col gap-gutter-xs font-body text-body-sm text-light-on-surface list-disc list-inside">
                  {activeModule.takeaways.map((takeaway) => (
                    <li key={takeaway}>{takeaway}</li>
                  ))}
                </ul>
              </div>

              {/* Code Toolbar */}
              <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                <span className="font-mono text-mono-sm text-light-on-surface-variant">
                  {activeModule.file}
                </span>
                <div className="flex items-center gap-gutter-md">
                  <button
                    type="button"
                    onClick={handleCopyCode}
                    className="inline-flex items-center gap-gutter-xs px-3 py-1.5 rounded-lg bg-light-surface-container-low border border-light-outline-variant text-light-on-surface font-label text-label-md hover:bg-light-surface-container whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-150"
                  >
                    {copiedId === activeModule.id ? (
                      <Check className="w-3.5 h-3.5 text-light-secondary" aria-hidden="true" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                    <span>{copiedId === activeModule.id ? 'Copied' : 'Copy TS'}</span>
                  </button>

                  <span
                    role="status"
                    className={`inline-flex items-center gap-1.5 font-mono text-mono-sm tabular-nums whitespace-nowrap ${
                      runState === 'passed'
                        ? 'text-light-secondary font-medium'
                        : runState === 'running'
                        ? 'text-light-primary font-medium'
                        : 'text-light-on-surface-variant'
                    }`}
                  >
                    {runState === 'running' && (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                    )}
                    {runState === 'passed' && (
                      <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                    <span>
                      {runState === 'idle'
                        ? 'Ready'
                        : runState === 'running'
                        ? 'Executing...'
                        : `Passed (${runDurationMs}ms)`}
                    </span>
                  </span>
                </div>
              </div>

              {/* TypeScript Code Block */}
              <div className="p-gutter-md rounded-md bg-light-inverse-surface text-light-inverse-on-surface overflow-x-auto">
                <pre className="font-mono text-mono-sm leading-relaxed whitespace-pre">
                  {activeModule.code}
                </pre>
              </div>

              {/* Playwright Trace Execution Log when Lab Runs */}
              {runState === 'passed' && (
                <div className="flex flex-col gap-gutter-xs p-gutter-md rounded-md bg-light-surface-container-low border border-light-outline-variant">
                  <div className="flex items-center justify-between gap-2 pb-1 border-b border-light-outline-variant/60">
                    <span className="inline-flex items-center gap-1.5 font-mono text-mono-sm text-light-secondary font-medium">
                      <Terminal className="w-3.5 h-3.5" aria-hidden="true" />
                      Playwright Step Trace · chromium
                    </span>
                    <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                      3/3 assertions passed
                    </span>
                  </div>
                  <div className="flex flex-col gap-1.5 pt-1">
                    {activeModule.traceSteps.map((step, idx) => (
                      <div
                        key={step.action}
                        className="flex items-center justify-between gap-gutter-sm font-mono text-mono-sm"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <CheckCircle2
                            className="w-3.5 h-3.5 shrink-0 text-light-secondary"
                            aria-hidden="true"
                          />
                          <span className="text-light-on-surface truncate">
                            {idx + 1}. {step.action}
                          </span>
                        </div>
                        <span className="shrink-0 text-light-on-surface-variant tabular-nums">
                          {step.durationMs}ms
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <footer className="flex flex-wrap items-center justify-between gap-gutter-md pt-gutter-md border-t border-light-outline-variant">
                <button
                  type="button"
                  onClick={() => onAskTutor(activeModule)}
                  className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-2.5 rounded-lg bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant font-label text-label-lg hover:bg-light-surface-container whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-150"
                >
                  <Sparkles className="w-4 h-4 text-light-secondary" aria-hidden="true" />
                  <span>Ask AI Tutor</span>
                </button>

                <button
                  type="button"
                  onClick={handleRunLab}
                  disabled={runState === 'running'}
                  className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-2.5 rounded-lg bg-light-primary text-light-on-primary font-label text-label-lg shadow-sm hover:bg-light-primary-container disabled:opacity-70 whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-150"
                >
                  <Play className="w-4 h-4" aria-hidden="true" />
                  <span>{runState === 'running' ? 'Running Lab...' : 'Run Lesson Lab'}</span>
                </button>
              </footer>
            </article>
          </div>
        </div>
      </div>
    </section>
  );
};
