import React from 'react';
import { Sparkles, Play } from 'lucide-react';
import type { AppSectionView } from '../data/courseData';

interface HeaderProps {
  activeView: AppSectionView;
  onSelectView: (view: AppSectionView) => void;
  onOpenCopilot: () => void;
  onRunSuite: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeView,
  onSelectView,
  onOpenCopilot,
  onRunSuite,
}) => {
  const navItems: { id: AppSectionView; label: string }[] = [
    { id: 'studio', label: 'AI Studio' },
    { id: 'self-healing', label: 'Self-Healing' },
    { id: 'browser-matrix', label: 'Browser Matrix' },
    { id: 'course', label: 'TS Course' },
  ];

  return (
    <header className="sticky top-0 z-30 bg-light-surface border-b border-light-outline-variant">
      <div className="max-w-7xl mx-auto px-gutter-lg py-gutter-md flex items-center justify-between gap-8">
        {/* Zone 1: Single-element Brand Zone */}
        <button
          type="button"
          onClick={() => onSelectView('course')}
          className="flex items-center gap-gutter-sm text-light-on-surface focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary rounded whitespace-nowrap shrink-0 cursor-pointer"
        >
          <svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true">
            <rect x="2" y="2" width="24" height="24" rx="6" className="fill-light-primary" />
            <path
              d="M9 10L13 14L9 18"
              stroke="#FFFFFF"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path d="M14.5 18H19" stroke="#99EFE5" strokeWidth="2.2" strokeLinecap="round" />
          </svg>
          <span className="font-headline text-title-lg text-light-on-surface">TraceMind</span>
        </button>

        {/* Zone 2: 4 concise single-line navigation links */}
        <nav aria-label="Primary" className="hidden md:flex items-center gap-gutter-xl">
          {navItems.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectView(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`font-label text-label-lg whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer pb-0.5 border-b-2 ${
                  isActive
                    ? 'text-light-primary border-light-primary'
                    : 'text-light-on-surface-variant border-transparent hover:text-light-on-surface hover:border-light-outline-variant'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Primary actions */}
        <div className="flex items-center gap-gutter-sm shrink-0">
          <button
            type="button"
            onClick={onOpenCopilot}
            className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-2 rounded-lg bg-light-secondary text-light-on-secondary font-label text-label-lg shadow-sm hover:bg-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-secondary transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Sparkles className="w-4 h-4" aria-hidden="true" />
            <span>Ask AI Copilot</span>
          </button>

          <button
            type="button"
            onClick={onRunSuite}
            className="hidden sm:inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-2 rounded-lg bg-light-primary text-light-on-primary font-label text-label-lg shadow-sm hover:bg-light-primary-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Play className="w-4 h-4" aria-hidden="true" />
            <span>Run Suite</span>
          </button>
        </div>
      </div>

      {/* Mobile navigation strip */}
      <nav
        aria-label="Mobile sections"
        className="flex md:hidden items-center gap-gutter-md overflow-x-auto px-gutter-lg pb-gutter-sm border-t border-light-outline-variant/50"
      >
        {navItems.map((item) => {
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectView(item.id)}
              className={`font-label text-label-md py-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
                isActive ? 'text-light-primary font-semibold' : 'text-light-on-surface-variant'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
};
