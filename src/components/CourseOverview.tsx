import React from 'react';
import { GraduationCap } from 'lucide-react';

interface CourseOverviewProps {
  completedCount: number;
  totalCount: number;
}

export const CourseOverview: React.FC<CourseOverviewProps> = ({
  completedCount,
  totalCount,
}) => {
  const pct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  return (
    <section id="course-overview" className="max-w-7xl mx-auto px-gutter-lg py-section-lg">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
        <div className="lg:col-span-7 flex flex-col gap-gutter-md">
          <div className="flex items-center gap-2 font-mono text-mono-sm text-light-secondary">
            <span>Playwright + TS 1.50</span>
            <span aria-hidden="true">·</span>
            <span>Engineering Track</span>
          </div>
          <h1 className="font-display text-display-lg-mobile lg:text-display-lg text-light-on-surface text-balance">
            Playwright &amp; TypeScript Mastery: Basic to Expert.
          </h1>
          <p className="font-body text-body-lg text-light-on-surface-variant text-pretty max-w-prose">
            16 hands-on engineering modules across 4 skill tiers—from your first typed{' '}
            <code className="font-mono text-mono-md text-light-on-surface bg-light-surface-container px-1.5 py-0.5 rounded-sm">
              getByRole
            </code>{' '}
            locator and auto-waiting assertion to custom fixtures, network mocking, and parallel CI sharding.
          </p>
        </div>

        {/* Progress & Mastery Summary Card */}
        <div className="lg:col-span-5">
          <article className="flex flex-col gap-gutter-md p-gutter-lg rounded-md bg-light-surface-container-lowest border border-light-outline-variant shadow-sm">
            <header className="flex items-center justify-between gap-gutter-sm">
              <div className="flex items-center gap-gutter-sm">
                <GraduationCap className="w-5 h-5 text-light-primary" aria-hidden="true" />
                <h2 className="font-headline text-title-lg text-light-on-surface">
                  Curriculum Progress
                </h2>
              </div>
              <span className="font-mono text-mono-md text-light-secondary tabular-nums">
                {pct}%
              </span>
            </header>

            <div
              className="w-full h-2.5 rounded-full bg-light-surface-container overflow-hidden"
              role="progressbar"
              aria-valuenow={completedCount}
              aria-valuemin={0}
              aria-valuemax={totalCount}
              aria-label="Course lessons completed"
            >
              <div
                className="h-full bg-light-secondary rounded-full transition-all duration-200"
                style={{ width: `${pct}%` }}
              />
            </div>

            <div className="grid grid-cols-3 gap-gutter-md pt-gutter-xs">
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-headline text-headline-md text-light-on-surface tabular-nums">
                  {completedCount} / {totalCount}
                </span>
                <span className="font-body text-body-sm text-light-on-surface-variant">
                  Lessons done
                </span>
              </div>
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-headline text-headline-md text-light-secondary tabular-nums">
                  4 Tiers
                </span>
                <span className="font-body text-body-sm text-light-on-surface-variant">
                  Basic to Expert
                </span>
              </div>
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-headline text-headline-md text-light-primary tabular-nums">
                  6h 15m
                </span>
                <span className="font-body text-body-sm text-light-on-surface-variant">
                  TypeScript labs
                </span>
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
};
