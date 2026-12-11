export type SkillLevel = 'Basic' | 'Intermediate' | 'Advanced' | 'Expert';
export type FeasibilityTier = 'Feasible' | 'Conditional' | 'Out of Scope';
export type AppSectionView = 'course' | 'studio' | 'self-healing' | 'browser-matrix';

export interface CourseModule {
  id: number;
  num: string;
  level: SkillLevel;
  duration: string;
  defaultDone: boolean;
  title: string;
  file: string;
  summary: string;
  takeaways: string[];
  code: string;
  traceSteps: {
    action: string;
    locator: string;
    durationMs: number;
  }[];
}

export interface FeasibilityScenario {
  id: string;
  title: string;
  tier: FeasibilityTier;
  strategy: string;
  desc: string;
  code: string;
  checklist: string[];
}

export interface SelfHealingCase {
  id: string;
  specFile: string;
  testName: string;
  brokenLocator: string;
  failureReason: string;
  healedLocator: string;
  confidence: number;
  ariaSnapshot: string[];
  patchDiff: string;
}

export interface BrowserMatrixTarget {
  id: 'chromium' | 'webkit' | 'firefox';
  name: string;
  engineVersion: string;
  viewports: string[];
  passCount: number;
  totalCount: number;
  avgDurationMs: number;
  notes: string;
}

export const COURSE_MODULES: CourseModule[] = [
  {
    id: 1,
    num: '01',
    level: 'Basic',
    duration: '15 min',
    defaultDone: true,
    title: 'Setup, tsconfig & First Typed Test',
    file: 'tests/01-setup.spec.ts',
    summary:
      'Initialize Playwright with strict TypeScript compiler checks, configure browser projects, and write your first deterministic assertion.',
    takeaways: [
      'Enable strict: true and noUncheckedIndexedAccess in tsconfig.json',
      'Understand test() fixture destructuring ({ page, request })',
      'Run headed, UI mode, and headless CI executions',
    ],
    code: `import { test, expect } from '@playwright/test';

test('loads TraceMind studio with accessible heading', async ({ page }) => {
  await page.goto('https://tracemind.dev');

  const heading = page.getByRole('heading', {
    name: /Autonomous Playwright specs/i,
  });

  await expect(heading).toBeVisible();
  await expect(page).toHaveTitle(/TraceMind/);
});`,
    traceSteps: [
      { action: 'page.goto("https://tracemind.dev")', locator: 'document', durationMs: 410 },
      { action: 'expect(heading).toBeVisible()', locator: "getByRole('heading', { name: /Autonomous Playwright specs/i })", durationMs: 320 },
      { action: 'expect(page).toHaveTitle(/TraceMind/)', locator: 'page.title', durationMs: 210 },
    ],
  },
  {
    id: 2,
    num: '02',
    level: 'Basic',
    duration: '20 min',
    defaultDone: true,
    title: 'Accessibility-First Locators',
    file: 'tests/02-locators.spec.ts',
    summary:
      'Replace brittle CSS/XPath selectors with user-facing role, label, and text locators that enforce strict mode.',
    takeaways: [
      'Prioritize getByRole(), getByLabel(), and getByTestId()',
      'Scope nested elements with locator.filter({ hasText })',
      'Avoid strict-mode collisions on repeated list items',
    ],
    code: `import { test, expect } from '@playwright/test';

test('scopes action inside specific billing card', async ({ page }) => {
  await page.goto('/settings/billing');

  const proPlanCard = page
    .getByRole('region', { name: 'Plans' })
    .getByRole('article')
    .filter({ hasText: 'Pro Team' });

  await proPlanCard.getByRole('button', { name: 'Upgrade' }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
});`,
    traceSteps: [
      { action: 'page.goto("/settings/billing")', locator: 'document', durationMs: 290 },
      { action: 'proPlanCard.getByRole("button").click()', locator: "article:has-text('Pro Team') >> role=button[name='Upgrade']", durationMs: 380 },
      { action: 'expect(dialog).toBeVisible()', locator: "getByRole('dialog')", durationMs: 145 },
    ],
  },
  {
    id: 3,
    num: '03',
    level: 'Basic',
    duration: '18 min',
    defaultDone: false,
    title: 'Auto-Waiting & Web-First Assertions',
    file: 'tests/03-assertions.spec.ts',
    summary:
      'Eliminate flaky waitForTimeout calls using Playwright auto-retrying web-first assertions.',
    takeaways: [
      'Understand actionability checks (visible, stable, enabled)',
      'Use async expect(locator).toHaveText() instead of textContent()',
      'Configure custom assertion timeouts per check',
    ],
    code: `import { test, expect } from '@playwright/test';

test('waits for async status transition without sleeps', async ({ page }) => {
  await page.goto('/jobs');
  await page.getByRole('button', { name: 'Trigger Build' }).click();

  const statusBadge = page.getByTestId('build-status');
  await expect(statusBadge).toHaveText('Passed', { timeout: 10_000 });
});`,
    traceSteps: [
      { action: 'page.goto("/jobs")', locator: 'document', durationMs: 240 },
      { action: 'Trigger Build click', locator: "getByRole('button', { name: 'Trigger Build' })", durationMs: 185 },
      { action: 'expect(statusBadge).toHaveText("Passed")', locator: "getByTestId('build-status')", durationMs: 620 },
    ],
  },
  {
    id: 4,
    num: '04',
    level: 'Basic',
    duration: '22 min',
    defaultDone: false,
    title: 'Forms, Checkboxes & File Uploads',
    file: 'tests/04-forms-uploads.spec.ts',
    summary:
      'Automate complex forms, keyboard shortcuts, select dropdowns, and multi-file uploads safely.',
    takeaways: [
      'Use fill() vs pressSequentially() for masked inputs',
      'Handle native <select> with selectOption()',
      'Upload Buffer or disk files via setInputFiles()',
    ],
    code: `import { test, expect } from '@playwright/test';

test('submits profile form with avatar upload', async ({ page }) => {
  await page.goto('/profile');
  await page.getByLabel('Display name').fill('Ada Lovelace');
  await page.getByLabel('Role').selectOption('qa-architect');
  await page.getByLabel('Avatar').setInputFiles('fixtures/avatar.png');

  await page.getByRole('button', { name: 'Save Profile' }).click();
  await expect(page.getByRole('status')).toContainText('Saved');
});`,
    traceSteps: [
      { action: 'fill("Ada Lovelace") & selectOption', locator: "getByLabel('Display name')", durationMs: 270 },
      { action: 'setInputFiles("fixtures/avatar.png")', locator: "getByLabel('Avatar')", durationMs: 195 },
      { action: 'Save Profile & expect status Saved', locator: "getByRole('status')", durationMs: 310 },
    ],
  },
  {
    id: 5,
    num: '05',
    level: 'Intermediate',
    duration: '25 min',
    defaultDone: false,
    title: 'Typed Page Object Model (POM)',
    file: 'pages/CheckoutPage.ts',
    summary:
      'Structure large test suites with strongly-typed Page Objects that encapsulate locators and user flows.',
    takeaways: [
      'Declare readonly Locator fields initialized in constructor',
      'Keep assertions in tests or dedicated expect helper methods',
      'Share typed POMs across specs via fixtures',
    ],
    code: `import { type Locator, type Page, expect } from '@playwright/test';

export class CheckoutPage {
  readonly cardInput: Locator;
  readonly payButton: Locator;

  constructor(readonly page: Page) {
    this.cardInput = page.getByLabel('Card number');
    this.payButton = page.getByRole('button', { name: /Pay/i });
  }

  async submitPayment(cardNumber: string): Promise<void> {
    await this.cardInput.fill(cardNumber);
    await this.payButton.click();
    await expect(this.page.getByRole('heading', { name: 'Confirmed' })).toBeVisible();
  }
}`,
    traceSteps: [
      { action: 'new CheckoutPage(page)', locator: 'CheckoutPage constructor', durationMs: 90 },
      { action: 'submitPayment("4242...")', locator: "getByLabel('Card number')", durationMs: 415 },
      { action: 'expect(Confirmed heading).toBeVisible()', locator: "getByRole('heading', { name: 'Confirmed' })", durationMs: 280 },
    ],
  },
  {
    id: 6,
    num: '06',
    level: 'Intermediate',
    duration: '28 min',
    defaultDone: false,
    title: 'Custom Fixtures & Dependency Injection',
    file: 'fixtures/appFixtures.ts',
    summary:
      'Extend Playwright test with typed fixtures for automatic setup, teardown, and isolated test state.',
    takeaways: [
      'Define Worker vs Test scoped fixtures with test.extend<T>()',
      'Guarantee teardown runs even when a test fails',
      'Compose multiple fixture files with mergeTests()',
    ],
    code: `import { test as base } from '@playwright/test';
import { CheckoutPage } from '../pages/CheckoutPage';

type AppFixtures = { checkoutPage: CheckoutPage };

export const test = base.extend<AppFixtures>({
  checkoutPage: async ({ page }, use) => {
    const checkout = new CheckoutPage(page);
    await page.goto('/checkout');
    await use(checkout);
  },
});`,
    traceSteps: [
      { action: 'fixture:checkoutPage setup', locator: 'page.goto("/checkout")', durationMs: 310 },
      { action: 'use(checkout) execution', locator: 'AppFixtures', durationMs: 440 },
      { action: 'fixture:checkoutPage teardown', locator: 'context cleanup', durationMs: 65 },
    ],
  },
  {
    id: 7,
    num: '07',
    level: 'Intermediate',
    duration: '24 min',
    defaultDone: false,
    title: 'Network Interception & API Mocking',
    file: 'tests/07-network-mock.spec.ts',
    summary:
      'Intercept HTTP/GraphQL traffic, simulate 500 errors, and assert outgoing request payloads.',
    takeaways: [
      'Stub JSON responses deterministically with page.route()',
      'Modify live responses with route.fetch() + route.fulfill()',
      'Wait for specific API calls using page.waitForResponse()',
    ],
    code: `import { test, expect } from '@playwright/test';

test('renders fallback banner when telemetry API returns 503', async ({ page }) => {
  await page.route('**/api/v1/telemetry', async (route) => {
    await route.fulfill({
      status: 503,
      contentType: 'application/json',
      body: JSON.stringify({ error: 'Upstream unavailable' }),
    });
  });

  await page.goto('/dashboard');
  await expect(page.getByRole('alert')).toContainText('Upstream unavailable');
});`,
    traceSteps: [
      { action: 'page.route("**/api/v1/telemetry")', locator: 'network interceptor', durationMs: 45 },
      { action: 'route.fulfill({ status: 503 })', locator: 'GET /api/v1/telemetry', durationMs: 110 },
      { action: 'expect(alert).toContainText("Upstream unavailable")', locator: "getByRole('alert')", durationMs: 260 },
    ],
  },
  {
    id: 8,
    num: '08',
    level: 'Intermediate',
    duration: '22 min',
    defaultDone: false,
    title: 'Multi-Tab, Popups & iFrames',
    file: 'tests/08-iframes-popups.spec.ts',
    summary:
      'Test OAuth popups, new browser tabs, and nested payment iFrames like Stripe 3DS.',
    takeaways: [
      'Interact inside cross-origin frames with page.frameLocator()',
      'Capture new tabs via context.waitForEvent("page")',
      'Verify popup URLs and postMessage handshakes',
    ],
    code: `import { test, expect } from '@playwright/test';

test('completes 3DS challenge inside nested iframe', async ({ page }) => {
  await page.goto('/checkout');
  const frame = page.frameLocator('iframe[title="3DS Challenge"]');
  await frame.getByRole('button', { name: 'Approve' }).click();
  await expect(page.getByText('Payment verified')).toBeVisible();
});`,
    traceSteps: [
      { action: 'page.frameLocator("iframe[title=3DS Challenge]")', locator: 'cross-origin frame', durationMs: 210 },
      { action: 'frame.getByRole("button", { name: "Approve" }).click()', locator: "frame >> role=button[name='Approve']", durationMs: 390 },
      { action: 'expect(page.getByText("Payment verified")).toBeVisible()', locator: "getByText('Payment verified')", durationMs: 240 },
    ],
  },
  {
    id: 9,
    num: '09',
    level: 'Advanced',
    duration: '26 min',
    defaultDone: false,
    title: 'Auth State Reuse & StorageState',
    file: 'tests/auth.setup.ts',
    summary:
      'Authenticate once in a setup project and reuse cookies/localStorage across all parallel workers.',
    takeaways: [
      'Configure dependencies: ["setup"] in playwright.config.ts',
      'Persist session tokens to playwright/.auth/admin.json',
      'Test multi-role RBAC with per-file test.use({ storageState })',
    ],
    code: `import { test as setup, expect } from '@playwright/test';

const authFile = 'playwright/.auth/user.json';

setup('authenticate as admin', async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Email').fill(process.env.ADMIN_EMAIL!);
  await page.getByLabel('Password').fill(process.env.ADMIN_PASS!);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page).toHaveURL('/dashboard');
  await page.context().storageState({ path: authFile });
});`,
    traceSteps: [
      { action: 'setup project: sign in as admin', locator: "getByRole('button', { name: 'Sign in' })", durationMs: 490 },
      { action: 'expect(page).toHaveURL("/dashboard")', locator: 'page.url', durationMs: 180 },
      { action: 'context.storageState({ path })', locator: 'playwright/.auth/user.json', durationMs: 55 },
    ],
  },
  {
    id: 10,
    num: '10',
    level: 'Advanced',
    duration: '24 min',
    defaultDone: false,
    title: 'API Testing + Hybrid UI/API Flows',
    file: 'tests/10-api-hybrid.spec.ts',
    summary:
      'Seed test data via Playwright APIRequestContext before opening the browser for ultra-fast E2E tests.',
    takeaways: [
      'Use request.post() with typed response interfaces',
      'Verify HTTP status, headers, and JSON payloads',
      'Clean up created entities in afterEach hooks',
    ],
    code: `import { test, expect } from '@playwright/test';

test('seeds order via API and verifies in UI', async ({ request, page }) => {
  const res = await request.post('/api/orders', { data: { sku: 'PRO-YEAR', qty: 1 } });
  expect(res.ok()).toBeTruthy();
  const { orderId } = (await res.json()) as { orderId: string };

  await page.goto(\`/orders/\${orderId}\`);
  await expect(page.getByRole('heading')).toContainText(orderId);
});`,
    traceSteps: [
      { action: 'request.post("/api/orders")', locator: 'APIRequestContext', durationMs: 120 },
      { action: 'page.goto("/orders/ORD-9042")', locator: 'document', durationMs: 280 },
      { action: 'expect(heading).toContainText("ORD-9042")', locator: "getByRole('heading')", durationMs: 145 },
    ],
  },
  {
    id: 11,
    num: '11',
    level: 'Advanced',
    duration: '20 min',
    defaultDone: false,
    title: 'Trace Viewer, Time-Travel & Flake Triage',
    file: 'playwright.config.ts',
    summary:
      'Capture full DOM snapshots, console logs, and network waterfalls on CI retries to diagnose flakes in seconds.',
    takeaways: [
      'Set trace: "on-first-retry" for zero-overhead CI runs',
      'Inspect before/after action snapshots in Trace Viewer',
      'Attach custom annotations and screenshots to testInfo',
    ],
    code: `import { defineConfig } from '@playwright/test';

export default defineConfig({
  retries: process.env.CI ? 2 : 0,
  use: {
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
});`,
    traceSteps: [
      { action: 'Load playwright.config.ts', locator: 'defineConfig', durationMs: 35 },
      { action: 'Verify trace: "on-first-retry" archive', locator: 'test-results/trace.zip', durationMs: 210 },
      { action: 'Attach DOM + Network waterfall snapshot', locator: 'TraceViewer', durationMs: 165 },
    ],
  },
  {
    id: 12,
    num: '12',
    level: 'Advanced',
    duration: '22 min',
    defaultDone: false,
    title: 'Visual Regression & Screenshot Diffs',
    file: 'tests/12-visual-diff.spec.ts',
    summary:
      'Catch unintended CSS regressions with pixel-accurate screenshot comparisons and dynamic region masking.',
    takeaways: [
      'Mask timestamps and avatars with mask: [locator]',
      'Control tolerance via maxDiffPixelRatio',
      'Update baselines cleanly in Dockerized Linux CI',
    ],
    code: `import { test, expect } from '@playwright/test';

test('matches pricing table visual baseline', async ({ page }) => {
  await page.goto('/pricing');
  await expect(page.getByTestId('pricing-grid')).toHaveScreenshot('pricing.png', {
    mask: [page.getByTestId('live-clock')],
    maxDiffPixelRatio: 0.01,
  });
});`,
    traceSteps: [
      { action: 'page.goto("/pricing")', locator: 'document', durationMs: 260 },
      { action: 'Mask dynamic locator [data-testid="live-clock"]', locator: "getByTestId('live-clock')", durationMs: 70 },
      { action: 'toHaveScreenshot("pricing.png") pixel diff: 0.00%', locator: "getByTestId('pricing-grid')", durationMs: 520 },
    ],
  },
  {
    id: 13,
    num: '13',
    level: 'Expert',
    duration: '30 min',
    defaultDone: false,
    title: 'Parallel Sharding & Worker Isolation',
    file: '.github/workflows/playwright.yml',
    summary:
      'Scale thousands of Playwright tests across GitHub Actions matrices using --shard and blob report merging.',
    takeaways: [
      'Partition suites with --shard=1/4 across CI runners',
      'Use workerInfo.parallelIndex for isolated DB schemas',
      'Merge blob reports into a single HTML artifact',
    ],
    code: `import { test as base } from '@playwright/test';

export const test = base.extend<{}, { workerSchema: string }>({
  workerSchema: [async ({}, use, workerInfo) => {
    const schema = \`test_worker_\${workerInfo.parallelIndex}\`;
    await use(schema);
  }, { scope: 'worker' }],
});`,
    traceSteps: [
      { action: 'Allocate workerSchema: test_worker_0', locator: 'workerInfo.parallelIndex', durationMs: 115 },
      { action: 'Execute shard 1/4 (4 specs)', locator: 'GitHub Actions matrix', durationMs: 680 },
      { action: 'npx playwright merge-reports --reporter html', locator: 'blob-report/', durationMs: 195 },
    ],
  },
  {
    id: 14,
    num: '14',
    level: 'Expert',
    duration: '28 min',
    defaultDone: false,
    title: 'Component Testing & Shadow DOM',
    file: 'src/Button.spec.tsx',
    summary:
      'Mount React/TypeScript components directly in real browsers and pierce Shadow DOM boundaries.',
    takeaways: [
      'Use @playwright/experimental-ct-react for component mounts',
      'Pass typed props and assert emitted callbacks',
      'Verify CSS computed styles and focus rings in WebKit',
    ],
    code: `import { test, expect } from '@playwright/experimental-ct-react';
import { ActionButton } from './ActionButton';

test('fires onRun callback when clicked', async ({ mount }) => {
  let triggered = false;
  const component = await mount(
    <ActionButton label="Run Suite" onRun={() => { triggered = true; }} />
  );
  await component.getByRole('button', { name: 'Run Suite' }).click();
  expect(triggered).toBe(true);
});`,
    traceSteps: [
      { action: 'mount(<ActionButton label="Run Suite" />)', locator: 'CT Vite Harness', durationMs: 340 },
      { action: 'component.getByRole("button").click()', locator: "getByRole('button', { name: 'Run Suite' })", durationMs: 150 },
      { action: 'expect(triggered).toBe(true)', locator: 'callback assertion', durationMs: 25 },
    ],
  },
  {
    id: 15,
    num: '15',
    level: 'Expert',
    duration: '25 min',
    defaultDone: false,
    title: 'Accessibility Audits & Performance Budgets',
    file: 'tests/15-a11y-perf.spec.ts',
    summary:
      'Enforce WCAG 2.1 AA compliance with axe-core and fail PRs that regress Core Web Vitals.',
    takeaways: [
      'Scan rendered pages with AxeBuilder({ page }).analyze()',
      'Assert zero critical/serious violations in CI',
      'Measure LCP and CLS via PerformanceObserver',
    ],
    code: `import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('checkout has zero WCAG AA violations', async ({ page }) => {
  await page.goto('/checkout');
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa'])
    .analyze();
  expect(results.violations).toEqual([]);
});`,
    traceSteps: [
      { action: 'page.goto("/checkout")', locator: 'document', durationMs: 250 },
      { action: 'AxeBuilder.withTags(["wcag2a", "wcag2aa"]).analyze()', locator: 'axe-core DOM scan', durationMs: 410 },
      { action: 'expect(results.violations).toEqual([])', locator: '0 violations', durationMs: 30 },
    ],
  },
  {
    id: 16,
    num: '16',
    level: 'Expert',
    duration: '30 min',
    defaultDone: false,
    title: 'AI Self-Healing & Autonomous Agents',
    file: 'tracemind.config.ts',
    summary:
      'Combine Playwright accessibility snapshots with AI locator recovery and automated PR patch synthesis.',
    takeaways: [
      'Capture semantic aria-trees on locator timeout',
      'Gate auto-patches on >= 95% confidence + strict mode check',
      'Emit typed Playwright diffs back to your pull request',
    ],
    code: `import { defineAgentWorkflow } from '@tracemind/playwright-ai';

export default defineAgentWorkflow({
  name: 'expert-self-heal-guard',
  policy: 'strict-a11y-locators',
  engines: ['chromium', 'webkit', 'firefox'],
  selfHeal: { minConfidence: 0.95, openPatchPR: true },
});`,
    traceSteps: [
      { action: 'Capture semantic ARIA snapshot on timeout', locator: 'page.ariaSnapshot()', durationMs: 180 },
      { action: 'Score candidate locator (confidence: 98.4%)', locator: "getByRole('button', { name: 'Submit Order' })", durationMs: 290 },
      { action: 'Validate strict mode across chromium/webkit/firefox', locator: 'PR patch verified', durationMs: 370 },
    ],
  },
];

export const FEASIBILITY_SCENARIOS: FeasibilityScenario[] = [
  {
    id: 'spa-auth',
    title: 'Multi-Step SPA & Auth Reuse',
    tier: 'Feasible',
    strategy: 'storageState + web-first assertions',
    desc: 'Authenticate once in a setup project and reuse cookies and localStorage across all parallel workers for fast, deterministic RBAC testing.',
    code: `test.use({ storageState: 'playwright/.auth/admin.json' });
await page.goto('/admin/users');
await expect(page.getByRole('table')).toBeVisible();`,
    checklist: [
      'Determinism: seed or reset test data via API',
      'Locator stability: prefer role, label, or test-id',
      'External isolation: sandbox or mock 3rd-party APIs',
    ],
  },
  {
    id: 'api-hybrid',
    title: 'Hybrid API Seeding + Network Mocking',
    tier: 'Feasible',
    strategy: 'APIRequestContext + page.route()',
    desc: 'Seed records via request.post() before opening the browser, and stub 503/edge responses with page.route() for zero-flake error testing.',
    code: `await page.route('**/api/v1/billing', r => r.fulfill({ status: 503 }));
await page.goto('/billing');
await expect(page.getByRole('alert')).toBeVisible();`,
    checklist: [
      'Verify contract types match backend OpenAPI schema',
      'Reset route handlers between tests automatically via page scope',
      'Assert both loading skeleton and error recovery state',
    ],
  },
  {
    id: 'captcha-otp',
    title: 'CAPTCHA, Bot Checks & SMS OTP',
    tier: 'Conditional',
    strategy: 'Staging bypass token / Mailhog API',
    desc: 'Never automate real CAPTCHAs or personal SMS inboxes. Use staging test keys, bypass headers, or query a test-only OTP endpoint via request.',
    code: `const res = await request.get('/api/test/latest-otp?user=qa');
const { code } = await res.json();
await page.getByLabel('OTP Code').fill(code);`,
    checklist: [
      'Provision dedicated staging test bypass secret via CI env',
      'Use ephemeral Mailhog/Mailpit REST inbox for email verification',
      'Ensure production builds reject test-only OTP endpoints',
    ],
  },
  {
    id: 'stripe-3ds',
    title: 'Hosted Payment Gateways & 3DS iFrames',
    tier: 'Conditional',
    strategy: 'frameLocator + sandbox test cards',
    desc: 'Interact inside cross-origin payment frames using page.frameLocator() with provider sandbox cards, or stub webhook callbacks in CI.',
    code: `const frame = page.frameLocator('iframe[title="3DS Challenge"]');
await frame.getByRole('button', { name: 'Complete Auth' }).click();`,
    checklist: [
      'Use official gateway sandbox card numbers (never live cards)',
      'Locate frames by stable title or name attributes',
      'Verify asynchronous webhook completion via polling assertion',
    ],
  },
  {
    id: 'media-perms',
    title: 'Camera, Microphone & Geolocation Prompts',
    tier: 'Conditional',
    strategy: 'context.grantPermissions + fake media',
    desc: 'Bypass native OS permission popups by granting browser permissions on the BrowserContext and launching Chromium with fake media flags.',
    code: `await context.grantPermissions(['camera', 'microphone']);
await page.goto('/studio/voice-check');`,
    checklist: [
      'Launch Chromium with --use-fake-device-for-media-stream',
      'Pass --use-fake-ui-for-media-stream for headless CI runners',
      'Assert WebRTC MediaStream tracks are active in page.evaluate()',
    ],
  },
  {
    id: 'native-drm',
    title: 'Native OS Apps, DRM Video & Load Testing',
    tier: 'Out of Scope',
    strategy: 'Use Appium / k6 outside Playwright',
    desc: 'Native desktop/mobile binaries, Widevine DRM streams, and 10k+ VU load tests belong to dedicated tools like Appium or k6.',
    code: `// Keep Playwright focused on browser E2E, Trace Viewer,
// Web Vitals, and WCAG accessibility gates.`,
    checklist: [
      'Route native iOS/Android binary flows to Appium / Maestro',
      'Run high-concurrency protocol load tests in k6 or Artillery',
      'Keep Playwright focused on functional E2E & accessibility gates',
    ],
  },
];

export const SELF_HEALING_CASES: SelfHealingCase[] = [
  {
    id: 'checkout-cta',
    specFile: 'tests/02-locators.spec.ts',
    testName: 'scopes action inside specific billing card',
    brokenLocator: "page.locator('#upgrade-btn-legacy')",
    failureReason: 'TimeoutError: locator("#upgrade-btn-legacy") resolved to 0 elements after Billing Card redesign.',
    healedLocator: "proPlanCard.getByRole('button', { name: 'Upgrade' })",
    confidence: 98.4,
    ariaSnapshot: [
      '- region "Plans":',
      '  - article:',
      '    - heading "Pro Team" [level=3]',
      '    - text "$49 / month"',
      '    - button "Upgrade"',
    ],
    patchDiff: `- await page.locator('#upgrade-btn-legacy').click();
+ const proPlanCard = page.getByRole('region', { name: 'Plans' })
+   .getByRole('article').filter({ hasText: 'Pro Team' });
+ await proPlanCard.getByRole('button', { name: 'Upgrade' }).click();`,
  },
  {
    id: 'profile-save',
    specFile: 'tests/04-forms-uploads.spec.ts',
    testName: 'submits profile form with avatar upload',
    brokenLocator: "page.locator('.btn-primary.submit-profile')",
    failureReason: 'Strict mode violation: ".btn-primary" matched 2 buttons after sticky footer toolbar was added.',
    healedLocator: "page.getByRole('button', { name: 'Save Profile' })",
    confidence: 96.8,
    ariaSnapshot: [
      '- form "Profile Settings":',
      '  - textbox "Display name"',
      '  - combobox "Role"',
      '  - button "Save Profile"',
    ],
    patchDiff: `- await page.locator('.btn-primary.submit-profile').click();
+ await page.getByRole('button', { name: 'Save Profile' }).click();`,
  },
  {
    id: 'telemetry-alert',
    specFile: 'tests/07-network-mock.spec.ts',
    testName: 'renders fallback banner when telemetry API returns 503',
    brokenLocator: "page.locator('div.toast-error-msg')",
    failureReason: 'Element detached from DOM after alert banner migrated to ARIA live region.',
    healedLocator: "page.getByRole('alert')",
    confidence: 99.1,
    ariaSnapshot: [
      '- main:',
      '  - alert:',
      '    - text "Upstream unavailable"',
    ],
    patchDiff: `- await expect(page.locator('div.toast-error-msg')).toContainText('Upstream unavailable');
+ await expect(page.getByRole('alert')).toContainText('Upstream unavailable');`,
  },
];

export const BROWSER_MATRIX_TARGETS: BrowserMatrixTarget[] = [
  {
    id: 'chromium',
    name: 'Chromium Desktop',
    engineVersion: 'Chromium 133.0 (V8)',
    viewports: ['1440×900', '1280×720'],
    passCount: 16,
    totalCount: 16,
    avgDurationMs: 680,
    notes: 'Supports CDP network throttling, performance metrics, and fake media streams.',
  },
  {
    id: 'webkit',
    name: 'WebKit Safari',
    engineVersion: 'WebKit 18.2',
    viewports: ['1440×900', '390×844 (iPhone 15)'],
    passCount: 16,
    totalCount: 16,
    avgDurationMs: 845,
    notes: 'Catches Safari-specific focus ring, date input, and sticky header layout regressions.',
  },
  {
    id: 'firefox',
    name: 'Firefox Quantum',
    engineVersion: 'Firefox 135.0',
    viewports: ['1440×900'],
    passCount: 16,
    totalCount: 16,
    avgDurationMs: 790,
    notes: 'Validates cross-engine Shadow DOM piercing, Flexbox wrapping, and storageState isolation.',
  },
];
