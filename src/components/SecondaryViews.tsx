import React, { useState } from 'react';
import {
  Sparkles,
  Play,
  Copy,
  Check,
  CheckCircle2,
  AlertTriangle,
  ArrowLeft,
  Loader2,
  ShieldCheck,
  Monitor,
} from 'lucide-react';
import {
  SELF_HEALING_CASES,
  BROWSER_MATRIX_TARGETS,
  type AppSectionView,
} from '../data/courseData';

interface SecondaryViewsProps {
  activeView: Exclude<AppSectionView, 'course'>;
  onReturnToCourse: () => void;
  onOpenCopilot: (prefill?: string) => void;
}

export const SecondaryViews: React.FC<SecondaryViewsProps> = ({
  activeView,
  onReturnToCourse,
  onOpenCopilot,
}) => {
  // AI Studio state
  const [targetUrl, setTargetUrl] = useState('https://tracemind.dev/checkout');
  const [scenarioPrompt, setScenarioPrompt] = useState(
    'Fill email and card number, click Pay Now, and assert the order confirmation heading and receipt ID are visible.'
  );
  const [generatedCode, setGeneratedCode] = useState(`import { test, expect } from '@playwright/test';

test('completes checkout flow and renders receipt', async ({ page }) => {
  await page.goto('https://tracemind.dev/checkout');

  await page.getByLabel('Email').fill('qa@tracemind.dev');
  await page.getByLabel('Card number').fill('4242 4242 4242 4242');
  await page.getByRole('button', { name: 'Pay Now' }).click();

  await expect(page.getByRole('heading', { name: /Order Confirmed/i })).toBeVisible();
  await expect(page.getByTestId('receipt-id')).toBeVisible();
});`);
  const [studioLoading, setStudioLoading] = useState(false);
  const [studioError, setStudioError] = useState<string | null>(null);
  const [studioCopied, setStudioCopied] = useState(false);

  // Self-Healing state
  const [selectedCaseId, setSelectedCaseId] = useState(SELF_HEALING_CASES[0].id);
  const [appliedPatches, setAppliedPatches] = useState<string[]>([]);

  // Browser Matrix state
  const [selectedViewport, setSelectedViewport] = useState<'all' | 'desktop' | 'mobile'>('all');

  const handleGenerateSpec = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!scenarioPrompt.trim() || studioLoading) return;
    setStudioLoading(true);
    setStudioError(null);
    try {
      const res = await fetch('/api/studio/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ scenarioPrompt, targetUrl }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || `Failed with status ${res.status}`);
      }
      setGeneratedCode(data.code);
    } catch (err: unknown) {
      setStudioError(err instanceof Error ? err.message : 'Unable to generate spec.');
    } finally {
      setStudioLoading(false);
    }
  };

  const handleCopyStudio = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(generatedCode).catch(() => {});
    }
    setStudioCopied(true);
    window.setTimeout(() => setStudioCopied(false), 1400);
  };

  const activeHealingCase =
    SELF_HEALING_CASES.find((c) => c.id === selectedCaseId) || SELF_HEALING_CASES[0];
  const isPatched = appliedPatches.includes(activeHealingCase.id);

  return (
    <section className="max-w-7xl mx-auto px-gutter-lg py-section-lg flex flex-col gap-gutter-xl">
      <div className="flex flex-wrap items-center justify-between gap-gutter-md">
        <button
          type="button"
          onClick={onReturnToCourse}
          className="inline-flex items-center gap-gutter-xs font-label text-label-lg text-light-primary hover:underline cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to TS Course (16 Modules)</span>
        </button>
      </div>

      {activeView === 'studio' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
          <div className="lg:col-span-5 flex flex-col gap-gutter-md">
            <h1 className="font-display text-display-md-mobile lg:text-display-md text-light-on-surface text-balance">
              AI Studio Spec Synthesizer.
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Describe a user journey in plain English and generate a strict TypeScript Playwright
              test using accessibility-first locators.
            </p>

            <form
              onSubmit={handleGenerateSpec}
              className="flex flex-col gap-gutter-md p-gutter-lg rounded-md bg-light-surface-container-lowest border border-light-outline-variant shadow-sm"
            >
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface">Target URL</span>
                <input
                  type="url"
                  value={targetUrl}
                  onChange={(e) => setTargetUrl(e.target.value)}
                  className="px-3 py-2 rounded-md bg-light-surface-container-low border border-light-outline-variant font-mono text-mono-sm text-light-on-surface focus:outline-none focus:border-light-secondary"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface">
                  User Journey Description
                </span>
                <textarea
                  rows={4}
                  value={scenarioPrompt}
                  onChange={(e) => setScenarioPrompt(e.target.value)}
                  className="px-3 py-2 rounded-md bg-light-surface-container-low border border-light-outline-variant font-body text-body-md text-light-on-surface focus:outline-none focus:border-light-secondary"
                />
              </label>

              {studioError && (
                <div
                  role="alert"
                  className="p-3 rounded-md bg-light-error-container text-light-on-error-container font-body text-body-sm"
                >
                  {studioError}
                </div>
              )}

              <button
                type="submit"
                disabled={studioLoading || !scenarioPrompt.trim()}
                className="inline-flex items-center justify-center gap-2 px-gutter-md py-2.5 rounded-lg bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container disabled:opacity-60 cursor-pointer"
              >
                {studioLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Sparkles className="w-4 h-4" aria-hidden="true" />
                )}
                <span>{studioLoading ? 'Synthesizing Spec...' : 'Generate Playwright Spec'}</span>
              </button>
            </form>
          </div>

          <div className="lg:col-span-7">
            <article className="flex flex-col gap-gutter-md p-gutter-lg rounded-md bg-light-surface-container-lowest border border-light-outline-variant shadow-sm">
              <header className="flex items-center justify-between gap-gutter-sm pb-gutter-sm border-b border-light-outline-variant">
                <span className="font-mono text-mono-sm text-light-on-surface-variant">
                  tests/generated-flow.spec.ts
                </span>
                <div className="flex items-center gap-gutter-sm">
                  <button
                    type="button"
                    onClick={handleCopyStudio}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-light-surface-container-low border border-light-outline-variant font-label text-label-md text-light-on-surface hover:bg-light-surface-container cursor-pointer"
                  >
                    {studioCopied ? (
                      <Check className="w-3.5 h-3.5 text-light-secondary" aria-hidden="true" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                    <span>{studioCopied ? 'Copied' : 'Copy TS'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onOpenCopilot(`Review this Playwright TypeScript test:\n\n${generatedCode}`)
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-light-secondary text-light-on-secondary font-label text-label-md hover:bg-accent cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Review in AI Tutor</span>
                  </button>
                </div>
              </header>

              <div className="p-gutter-md rounded-md bg-light-inverse-surface text-light-inverse-on-surface overflow-x-auto">
                <pre className="font-mono text-mono-sm leading-relaxed whitespace-pre">
                  {generatedCode}
                </pre>
              </div>
            </article>
          </div>
        </div>
      )}

      {activeView === 'self-healing' && (
        <div className="flex flex-col gap-gutter-xl">
          <div className="flex flex-col gap-gutter-sm max-w-2xl">
            <h1 className="font-display text-display-md-mobile lg:text-display-md text-light-on-surface text-balance">
              Self-Healing ARIA Locator Recovery.
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Inspect how TraceMind captures semantic accessibility snapshots on locator timeout and
              synthesizes strict-mode TypeScript patches.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
            <div className="lg:col-span-5 flex flex-col gap-gutter-sm">
              {SELF_HEALING_CASES.map((item) => {
                const selected = item.id === activeHealingCase.id;
                const patched = appliedPatches.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedCaseId(item.id)}
                    className={`w-full text-left flex items-center justify-between gap-gutter-sm p-gutter-md rounded-md bg-light-surface-container-lowest border transition-colors cursor-pointer ${
                      selected
                        ? 'border-light-primary shadow-sm'
                        : 'border-light-outline-variant hover:border-light-secondary'
                    }`}
                  >
                    <div className="flex flex-col gap-1 min-w-0">
                      <span className="font-headline text-title-md text-light-on-surface truncate">
                        {item.specFile}
                      </span>
                      <span className="font-mono text-mono-sm text-light-on-surface-variant truncate">
                        {item.brokenLocator}
                      </span>
                    </div>
                    <span className="shrink-0 font-mono text-mono-sm text-light-secondary tabular-nums">
                      {patched ? 'Patched' : `${item.confidence}%`}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="lg:col-span-7">
              <article className="flex flex-col gap-gutter-md p-gutter-lg rounded-md bg-light-surface-container-lowest border border-light-outline-variant shadow-sm">
                <header className="flex flex-wrap items-center justify-between gap-gutter-sm pb-gutter-md border-b border-light-outline-variant">
                  <div>
                    <h2 className="font-headline text-title-lg text-light-on-surface">
                      {activeHealingCase.testName}
                    </h2>
                    <span className="font-mono text-mono-sm text-light-on-surface-variant">
                      {activeHealingCase.specFile} · Confidence {activeHealingCase.confidence}%
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setAppliedPatches((prev) =>
                        prev.includes(activeHealingCase.id) ? prev : [...prev, activeHealingCase.id]
                      )
                    }
                    className={`inline-flex items-center gap-1.5 px-gutter-md py-2 rounded-lg font-label text-label-md cursor-pointer ${
                      isPatched
                        ? 'bg-light-secondary-container text-light-on-secondary-container'
                        : 'bg-light-primary text-light-on-primary hover:bg-light-primary-container'
                    }`}
                  >
                    <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                    <span>{isPatched ? 'Patch Verified' : 'Apply Healed Patch'}</span>
                  </button>
                </header>

                <div className="p-gutter-md rounded-md bg-light-error-container/50 border border-light-error/30 flex items-start gap-2 text-light-on-error-container">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <span className="font-mono text-mono-sm">{activeHealingCase.failureReason}</span>
                </div>

                <div className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-light-primary">
                    Captured ARIA Tree Snapshot
                  </span>
                  <div className="p-gutter-md rounded-md bg-light-surface-container-low border border-light-outline-variant font-mono text-mono-sm text-light-on-surface whitespace-pre overflow-x-auto">
                    {activeHealingCase.ariaSnapshot.join('\n')}
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-light-secondary">
                    Recommended TypeScript Diff
                  </span>
                  <div className="p-gutter-md rounded-md bg-light-inverse-surface text-light-inverse-on-surface font-mono text-mono-sm whitespace-pre overflow-x-auto">
                    {activeHealingCase.patchDiff}
                  </div>
                </div>
              </article>
            </div>
          </div>
        </div>
      )}

      {activeView === 'browser-matrix' && (
        <div className="flex flex-col gap-gutter-xl">
          <div className="flex flex-wrap items-end justify-between gap-gutter-md">
            <div className="flex flex-col gap-gutter-sm max-w-2xl">
              <h1 className="font-display text-display-md-mobile lg:text-display-md text-light-on-surface text-balance">
                Cross-Browser Execution Matrix.
              </h1>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Verify all 16 TypeScript course labs across Chromium, WebKit, and Firefox projects
                configured in <code className="font-mono text-mono-sm">playwright.config.ts</code>.
              </p>
            </div>

            <div
              role="tablist"
              aria-label="Viewport filter"
              className="flex items-center gap-1 p-1 rounded-lg bg-light-surface-container border border-light-outline-variant"
            >
              {(['all', 'desktop', 'mobile'] as const).map((vp) => (
                <button
                  key={vp}
                  type="button"
                  role="tab"
                  aria-selected={selectedViewport === vp}
                  onClick={() => setSelectedViewport(vp)}
                  className={`px-3 py-1.5 rounded-md font-label text-label-md capitalize cursor-pointer ${
                    selectedViewport === vp
                      ? 'bg-light-surface-container-lowest text-light-on-surface shadow-sm'
                      : 'text-light-on-surface-variant hover:text-light-on-surface'
                  }`}
                >
                  {vp}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg">
            {BROWSER_MATRIX_TARGETS.filter((target) => {
              if (selectedViewport === 'mobile') {
                return target.viewports.some((v) => v.includes('390'));
              }
              return true;
            }).map((target) => (
              <article
                key={target.id}
                className="flex flex-col justify-between gap-gutter-md p-gutter-lg rounded-md bg-light-surface-container-lowest border border-light-outline-variant shadow-sm"
              >
                <div className="flex flex-col gap-gutter-sm">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-2 font-headline text-title-lg text-light-on-surface">
                      <Monitor className="w-5 h-5 text-light-primary" aria-hidden="true" />
                      {target.name}
                    </span>
                    <span className="inline-flex items-center gap-1 font-mono text-mono-sm text-light-secondary tabular-nums">
                      <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                      {target.passCount}/{target.totalCount}
                    </span>
                  </div>

                  <span className="font-mono text-mono-sm text-light-on-surface-variant">
                    {target.engineVersion} · avg {target.avgDurationMs}ms
                  </span>

                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    {target.notes}
                  </p>
                </div>

                <div className="pt-gutter-sm border-t border-light-outline-variant flex items-center justify-between gap-2 font-mono text-mono-sm text-light-on-surface">
                  <span>Viewports</span>
                  <span className="tabular-nums">{target.viewports.join(', ')}</span>
                </div>
              </article>
            ))}
          </div>

          <div className="flex items-center justify-between p-gutter-lg rounded-md bg-light-surface-container-low border border-light-outline-variant">
            <div className="flex flex-col gap-1">
              <span className="font-headline text-title-md text-light-on-surface">
                Need help configuring CI sharding across these engines?
              </span>
              <span className="font-body text-body-sm text-light-on-surface-variant">
                Ask TraceMind AI Tutor for a GitHub Actions matrix configuration.
              </span>
            </div>
            <button
              type="button"
              onClick={() =>
                onOpenCopilot(
                  'Show a GitHub Actions matrix config running Chromium, WebKit, and Firefox with 4 shards.'
                )
              }
              className="inline-flex items-center gap-2 px-gutter-md py-2 rounded-lg bg-light-secondary text-light-on-secondary font-label text-label-lg hover:bg-accent cursor-pointer shrink-0"
            >
              <Play className="w-4 h-4" aria-hidden="true" />
              <span>Ask AI Tutor</span>
            </button>
          </div>
        </div>
      )}
    </section>
  );
};
