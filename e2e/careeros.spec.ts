import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test('landing page has a clear main landmark and no axe WCAG A/AA violations', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('What comes after Class 10?');
  await expect(page.getByRole('main')).toHaveCount(1);

  const accessibility = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22a', 'wcag22aa'])
    .analyze();
  expect(accessibility.violations).toEqual([]);
});

test('student can enter the demo, reach the AI agent, and receive a clearly labeled offline fallback', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Explore Demo Workspace (Arjun)' }).click();
  await expect(page.getByRole('main')).toBeVisible();
  await expect(page.getByRole('navigation', { name: 'Primary navigation' })).toBeVisible();

  await page.getByRole('button', { name: 'AI Career Agent', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'AI Career Agent' })).toBeVisible();
  await expect(page.getByRole('note')).toContainText('provider configured for this deployment');

  const prompt = page.getByRole('textbox', { name: 'Message for the AI Career Agent' });
  await expect(prompt).toBeVisible();
  await expect(prompt).toHaveAttribute('aria-describedby', 'ai-data-use-notice');
  await prompt.fill('What is one next step I can take?');
  await page.getByRole('button', { name: 'Send' }).click();

  await expect(page.getByText('AI unavailable; showing the local fallback.', { exact: false })).toBeVisible({ timeout: 10_000 });
  await expect(page.getByText(/AI provider is not configured/i)).toBeVisible();

  const accessibility = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22a', 'wcag22aa'])
    .analyze();
  expect(accessibility.violations).toEqual([]);
});

test('workspace skip link reaches main content and mobile navigation is labeled', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/#dashboard');
  await expect(page.getByRole('main')).toBeVisible();

  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to main content' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('main')).toBeFocused();

  const openMenu = page.getByRole('button', { name: 'Open navigation menu' });
  await openMenu.click();
  await expect(page.getByRole('dialog', { name: 'Primary navigation' })).toBeVisible();
  const closeMenu = page.getByRole('button', { name: 'Close navigation menu' });
  await expect(closeMenu).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(page.getByRole('button', { name: 'Reset to Demo (Arjun)' })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(closeMenu).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog', { name: 'Primary navigation' })).toHaveCount(0);
  await expect(openMenu).toBeFocused();
});

test('representative onboarding steps and workspace routes have no axe WCAG A/AA violations', async ({ page }) => {
  const tags = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22a', 'wcag22aa'];
  const failures: { route: string; violations: { id: string; impact: string | null; nodes: string[] }[] }[] = [];

  await page.goto('/#onboarding');
  for (const step of ['Personal & Academic Baseline', 'Direction, Goal & Study Capacity', 'Current Skills (Self-Reported)']) {
    await expect(page.getByRole('heading', { name: step })).toBeVisible();
    const result = await new AxeBuilder({ page }).withTags(tags).analyze();
    failures.push({
      route: `onboarding:${step}`,
      violations: result.violations.map((violation) => ({
        id: violation.id,
        impact: violation.impact,
        nodes: violation.nodes.map((node) => `${node.target.join(', ')}: ${node.failureSummary ?? ''}`),
      })),
    });
    if (step !== 'Current Skills (Self-Reported)') {
      await page.getByRole('button', { name: 'Continue' }).click();
    }
  }

  const routes = ['dashboard', 'discover', 'roadmap', 'learn', 'projects', 'opportunities', 'profile', 'agent'];
  for (const route of routes) {
    await page.goto(`/#${route}`);
    await expect(page.getByRole('main')).toBeVisible();
    const result = await new AxeBuilder({ page }).withTags(tags).analyze();
    failures.push({
      route,
      violations: result.violations.map((violation) => ({
        id: violation.id,
        impact: violation.impact,
        nodes: violation.nodes.map((node) => `${node.target.join(', ')}: ${node.failureSummary ?? ''}`),
      })),
    });
  }

  const violations = failures.filter((entry) => entry.violations.length > 0);
  expect(violations, JSON.stringify(violations, null, 2)).toEqual([]);
});

test('production document enforces strict CSP without unsafe-inline scripts and serves theme-init.js', async ({ request }) => {
  const homeResponse = await request.get('/');
  expect(homeResponse.status()).toBe(200);
  const csp = homeResponse.headers()['content-security-policy'] ?? '';
  expect(csp).toMatch(/(?:^|;\s*)script-src 'self'(?:;|$)/);
  expect(csp).not.toMatch(/script-src[^;]*'unsafe-inline'/);

  const html = await homeResponse.text();
  expect(html).toContain('<script src="/theme-init.js"></script>');

  const themeScript = await request.get('/theme-init.js');
  expect(themeScript.status()).toBe(200);
  expect(themeScript.headers()['content-type']).toContain('javascript');
});

test('student can validate, escape, and create a project in the accessible modal with local persistence', async ({ page }) => {
  await page.goto('/#projects');
  await expect(page).toHaveTitle('Projects & Proof — CareerOS');

  const addButton = page.getByRole('button', { name: 'Add Project' });
  await addButton.click();

  const dialog = page.getByRole('dialog', { name: 'Add Project to Career DNA' });
  await expect(dialog).toBeVisible();

  await dialog.getByRole('button', { name: 'Create Project' }).click();
  await expect(dialog.getByRole('alert')).toContainText('Project title and description are required.');

  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(addButton).toBeFocused();

  await addButton.click();
  await expect(dialog).toBeVisible();
  await dialog.getByLabel('Project Title *').fill('Distributed Rate Limiter');
  await dialog.getByLabel('Description *').fill('Sliding-window API limiter built with TypeScript and Redis.');
  await dialog.getByRole('button', { name: 'Create Project' }).click();

  await expect(dialog).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'Distributed Rate Limiter' })).toBeVisible();

  await page.reload();
  await expect(page.getByRole('heading', { name: 'Distributed Rate Limiter' })).toBeVisible();
});

test('engineering demo keeps its Post-10th pathway, exams, job exits, and saved selections', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Explore Demo Workspace (Arjun)' }).click();
  await expect(page.getByRole('heading', { name: 'Post-10th India Academic & Career Pathway' })).toBeVisible();

  await page.getByRole('button', { name: 'Open Full Pathway & Exams' }).click();
  await expect(page.getByRole('heading', { name: /10th → Intermediate \(PCM \/ MPC\) → B\.Tech → M\.Tech → PhD/i })).toBeVisible();

  // Switch planned academic horizon to PhD and verify stage inspection
  await page.getByLabel('Planned academic horizon').selectOption('phd');
  await page.getByRole('button', { name: /M\.Tech \/ MS/i }).click();
  await expect(page.getByRole('heading', { name: /Stage 4: Postgraduate Specialization/i })).toBeVisible();
  await expect(page.getByText(/Options to investigate: IITs, IISc Bengaluru, NITs/i)).toBeVisible();
  await expect(page.getByText(/Specialized Industry \/ R&D Job Exit/i)).toBeVisible();

  // Add the stage milestone directly into Roadmap and verify localStorage persistence across reload
  await page.getByRole('button', { name: 'Add Stage Milestone' }).click();
  await expect(page.getByRole('button', { name: 'Added to Roadmap' })).toBeDisabled();

  await page.reload();
  await expect(page.getByLabel('Planned academic horizon')).toHaveValue('phd');
  await expect(page.getByText('Plan GATE CS/DA Core Subjects & Shortlist M.Tech / MS Specializations')).toBeVisible();

  const accessibility = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22a', 'wcag22aa'])
    .analyze();
  expect(accessibility.violations).toEqual([]);
});
