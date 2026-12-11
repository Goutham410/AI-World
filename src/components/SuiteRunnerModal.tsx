import React, { useState, useEffect } from 'react';
import { X, Play, CheckCircle2, Loader2, Terminal } from 'lucide-react';
import type { CourseModule } from '../data/courseData';

interface SuiteRunnerModalProps {
  isOpen: boolean;
  onClose: () => void;
  modules: CourseModule[];
  onSelectModule: (id: number) => void;
}

export const SuiteRunnerModal: React.FC<SuiteRunnerModalProps> = ({
  isOpen,
  onClose,
  modules,
  onSelectModule,
}) => {
  const [completedCount, setCompletedCount] = useState(0);
  const [isRunning, setIsRunning] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setCompletedCount(0);
    setIsRunning(true);
    let current = 0;
    const timer = window.setInterval(() => {
      current += 1;
      setCompletedCount(current);
      if (current >= modules.length) {
        setIsRunning(false);
        window.clearInterval(timer);
      }
    }, 90);
    return () => window.clearInterval(timer);
  }, [isOpen, modules.length]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const rerunSuite = () => {
    setCompletedCount(0);
    setIsRunning(true);
    let current = 0;
    const timer = window.setInterval(() => {
      current += 1;
      setCompletedCount(current);
      if (current >= modules.length) {
        setIsRunning(false);
        window.clearInterval(timer);
      }
    }, 80);
  };

  const totalDurationMs = modules
    .slice(0, completedCount)
    .reduce(
      (sum, m) => sum + m.traceSteps.reduce((acc, step) => acc + step.durationMs, 0),
      0
    );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-gutter-md bg-light-on-surface/40"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="suite-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-3xl max-h-[85vh] bg-light-surface-container-lowest border border-light-outline-variant rounded-md shadow-2xl flex flex-col overflow-hidden"
      >
        <header className="p-gutter-lg border-b border-light-outline-variant flex items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-sm">
            <Terminal className="w-5 h-5 text-light-primary" aria-hidden="true" />
            <div>
              <h2 id="suite-modal-title" className="font-headline text-title-lg text-light-on-surface">
                Playwright Course Suite Runner
              </h2>
              <p className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                npx playwright test --project=chromium · {completedCount}/{modules.length} specs
              </p>
            </div>
          </div>

          <div className="flex items-center gap-gutter-sm">
            <button
              type="button"
              onClick={rerunSuite}
              disabled={isRunning}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container disabled:opacity-60 cursor-pointer"
            >
              <Play className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{isRunning ? 'Running...' : 'Re-run All'}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close suite runner"
              className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </header>

        <div className="px-gutter-lg py-gutter-md bg-light-surface-container-low border-b border-light-outline-variant flex flex-wrap items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-2 font-mono text-mono-sm">
            {isRunning ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-light-primary" aria-hidden="true" />
                <span className="text-light-primary font-medium">Executing 4 parallel workers...</span>
              </>
            ) : (
              <>
                <CheckCircle2 className="w-4 h-4 text-light-secondary" aria-hidden="true" />
                <span className="text-light-secondary font-medium">
                  All {modules.length} Playwright specs passed
                </span>
              </>
            )}
          </div>
          <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
            Total elapsed: {(totalDurationMs / 1000).toFixed(2)}s
          </span>
        </div>

        <div className="flex-1 overflow-y-auto p-gutter-lg flex flex-col gap-2">
          {modules.map((mod, idx) => {
            const done = idx < completedCount;
            const modMs = mod.traceSteps.reduce((acc, s) => acc + s.durationMs, 0);
            return (
              <button
                key={mod.id}
                type="button"
                onClick={() => {
                  onSelectModule(mod.id);
                  onClose();
                }}
                className="w-full text-left flex items-center justify-between gap-gutter-md p-3 rounded-md bg-light-surface-container-lowest border border-light-outline-variant hover:border-light-secondary transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-gutter-sm min-w-0">
                  {done ? (
                    <CheckCircle2 className="w-4 h-4 shrink-0 text-light-secondary" aria-hidden="true" />
                  ) : (
                    <Loader2 className="w-4 h-4 shrink-0 animate-spin text-light-outline" aria-hidden="true" />
                  )}
                  <span className="font-mono text-mono-sm text-light-on-surface truncate">
                    {mod.file}
                  </span>
                  <span className="hidden sm:inline font-body text-body-sm text-light-on-surface-variant truncate">
                    — {mod.title}
                  </span>
                </div>
                <span className="shrink-0 font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                  {done ? `${modMs}ms` : 'queued'}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
