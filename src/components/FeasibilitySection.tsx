import React, { useState } from 'react';
import { CheckCircle2, AlertTriangle, Ban } from 'lucide-react';
import {
  FEASIBILITY_SCENARIOS,
  type FeasibilityTier,
} from '../data/courseData';

type FeasibilityFilter = 'all' | FeasibilityTier;

export const FeasibilitySection: React.FC = () => {
  const [activeFilter, setActiveFilter] = useState<FeasibilityFilter>('all');
  const [activeId, setActiveId] = useState<string>(FEASIBILITY_SCENARIOS[0].id);

  const filtered =
    activeFilter === 'all'
      ? FEASIBILITY_SCENARIOS
      : FEASIBILITY_SCENARIOS.filter((s) => s.tier === activeFilter);

  const selectedItem =
    FEASIBILITY_SCENARIOS.find((s) => s.id === activeId) || FEASIBILITY_SCENARIOS[0];

  const handleFilterChange = (filter: FeasibilityFilter) => {
    setActiveFilter(filter);
    if (filter === 'all') return;
    const matchesCurrent = FEASIBILITY_SCENARIOS.some(
      (s) => s.id === activeId && s.tier === filter
    );
    if (!matchesCurrent) {
      const firstMatch = FEASIBILITY_SCENARIOS.find((s) => s.tier === filter);
      if (firstMatch) setActiveId(firstMatch.id);
    }
  };

  const tabs: { id: FeasibilityFilter; label: string }[] = [
    { id: 'all', label: `All (${FEASIBILITY_SCENARIOS.length})` },
    { id: 'Feasible', label: 'Feasible' },
    { id: 'Conditional', label: 'Conditional' },
    { id: 'Out of Scope', label: 'Out of Scope' },
  ];

  const renderTierIndicator = (tier: FeasibilityTier) => {
    if (tier === 'Feasible') {
      return (
        <span className="inline-flex items-center gap-1.5 font-label text-label-md text-light-secondary whitespace-nowrap shrink-0">
          <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
          <span>Feasible</span>
        </span>
      );
    }
    if (tier === 'Conditional') {
      return (
        <span className="inline-flex items-center gap-1.5 font-label text-label-md text-light-primary whitespace-nowrap shrink-0">
          <AlertTriangle className="w-4 h-4" aria-hidden="true" />
          <span>Conditional</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 font-label text-label-md text-light-error whitespace-nowrap shrink-0">
        <Ban className="w-4 h-4" aria-hidden="true" />
        <span>Out of Scope</span>
      </span>
    );
  };

  return (
    <section
      id="feasibility-matrix"
      className="bg-light-surface border-t border-light-outline-variant"
    >
      <div className="max-w-7xl mx-auto px-gutter-lg py-section-lg flex flex-col gap-gutter-xl">
        <div className="flex flex-wrap items-end justify-between gap-gutter-lg">
          <div className="flex flex-col gap-gutter-sm max-w-2xl">
            <h2 className="font-display text-display-md-mobile lg:text-display-md text-light-on-surface text-balance">
              Playwright Feasibility &amp; Practice Scenarios.
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
              Evaluate what Playwright + TypeScript automates natively, which scenarios require
              sandbox hooks or network mocks, and what belongs outside browser E2E.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Feasibility categories"
            className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-light-surface-container border border-light-outline-variant"
          >
            {tabs.map((tab) => {
              const selected = activeFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => handleFilterChange(tab.id)}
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
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
          {/* Left: Feasibility Scenarios List */}
          <div className="lg:col-span-7 flex flex-col gap-gutter-sm">
            {filtered.map((scenario) => {
              const selected = scenario.id === selectedItem.id;
              return (
                <button
                  key={scenario.id}
                  type="button"
                  onClick={() => setActiveId(scenario.id)}
                  aria-current={selected ? 'true' : undefined}
                  className={`w-full text-left flex items-center justify-between gap-gutter-sm p-gutter-md rounded-md bg-light-surface-container-lowest border transition-colors duration-150 cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary ${
                    selected
                      ? 'border-light-primary shadow-sm'
                      : 'border-light-outline-variant hover:border-light-secondary'
                  }`}
                >
                  <div className="flex flex-col gap-gutter-xs min-w-0 flex-1">
                    <span className="font-headline text-title-md text-light-on-surface">
                      {scenario.title}
                    </span>
                    <span className="font-mono text-mono-sm text-light-on-surface-variant">
                      {scenario.strategy}
                    </span>
                  </div>
                  {renderTierIndicator(scenario.tier)}
                </button>
              );
            })}
          </div>

          {/* Right: Selected Scenario Playbook & Checklist */}
          <div className="lg:col-span-5 flex flex-col gap-gutter-md">
            <article className="flex flex-col gap-gutter-md p-gutter-lg rounded-md bg-light-surface-container-lowest border border-light-outline-variant shadow-sm">
              <header className="flex flex-wrap items-center justify-between gap-gutter-sm pb-gutter-md border-b border-light-outline-variant">
                <div className="flex flex-col gap-gutter-xs min-w-0 flex-1">
                  <h3 className="font-headline text-title-lg text-light-on-surface">
                    {selectedItem.title}
                  </h3>
                  <span className="font-mono text-mono-sm text-light-on-surface-variant">
                    {selectedItem.strategy}
                  </span>
                </div>
                {renderTierIndicator(selectedItem.tier)}
              </header>

              <p className="font-body text-body-md text-light-on-surface-variant">
                {selectedItem.desc}
              </p>

              <div className="p-gutter-md rounded-md bg-light-inverse-surface text-light-inverse-on-surface overflow-x-auto">
                <pre className="font-mono text-mono-sm leading-relaxed whitespace-pre">
                  {selectedItem.code}
                </pre>
              </div>

              <div className="flex flex-col gap-gutter-xs p-gutter-md rounded-md bg-light-surface-container-low border border-light-outline-variant">
                <span className="font-label text-label-md text-light-primary">
                  Pre-Automation Feasibility Checklist
                </span>
                <ul className="flex flex-col gap-gutter-xs font-body text-body-sm text-light-on-surface list-disc list-inside">
                  {selectedItem.checklist.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
              </div>
            </article>
          </div>
        </div>
      </div>
    </section>
  );
};
