import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { CATALOG } from '../src/guidance/catalog';
import type { EducationStage, Stream } from '../src/guidance/types';

const WCAG = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22a', 'wcag22aa'];
async function onboard(page: Page, stream: Stream, stage: EducationStage, id: string) {
  await page.goto('/#onboarding');
  await page.getByLabel('Full Name').fill('Test Student');
  await page.getByLabel('Current educational stage').selectOption(stage);
  await page.getByLabel('Academic stream / subject combination').selectOption(stream);
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByLabel(/Target career —/).selectOption(id);
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('button', { name: 'Save Career DNA Locally' }).click();
  await expect(page.getByRole('heading', { name: /Welcome, Test Student/ })).toBeVisible();
}

const personas: { stream: Stream; stage: EducationStage; id: string }[] = [
  { stream: 'pcb', stage: 'intermediate', id: 'physician' },
  { stream: 'mec', stage: 'class10', id: 'accounting' },
  { stream: 'arts', stage: 'ug', id: 'design' },
  { stream: 'vocational', stage: 'iti', id: 'electrician' },
  { stream: 'pcm', stage: 'diploma', id: 'backend-engineering' },
  { stream: 'hec', stage: 'working', id: 'law' },
];
for (const persona of personas) {
  test(`${persona.stream}/${persona.stage}: a chosen goal changes the route, learning and project`, async ({
    page,
  }) => {
    if (persona.stream === 'arts' || persona.stream === 'vocational')
      await page.setViewportSize({ width: 390, height: 844 });
    const career = CATALOG.find((c) => c.id === persona.id)!;
    await onboard(page, persona.stream, persona.stage, persona.id);
    await page.getByRole('button', { name: 'Open Full Pathway & Exams' }).click();
    await expect(
      page.getByRole('heading', { name: `Routes towards ${career.title}` })
    ).toBeVisible();
    await page.getByRole('radio', { name: career.routes[1].title, exact: true }).check();
    await page.reload();
    await expect(
      page.getByRole('radio', { name: career.routes[1].title, exact: true })
    ).toBeChecked();
    await page.getByRole('button', { name: 'Start core learning' }).click();
    await expect(
      page.getByRole('heading', { name: `Assignment: ${career.project.title}` })
    ).toBeVisible();
    await page.goto('/#projects');
    await expect(page.getByText(career.project.title, { exact: true }).first()).toBeVisible();
    const snapshot = await page.evaluate(() =>
      JSON.parse(localStorage.getItem('careeros_career_dna_v1') ?? '{}')
    );
    expect(snapshot).toMatchObject({
      name: 'Test Student',
      targetTrackId: persona.id,
      educationRouteId: career.routes[1].id,
      guidance: { stream: persona.stream, stage: persona.stage },
    });
    expect(snapshot.projects).toEqual([]);
  });
}

test('an undecided student can choose outside their stream, inspect NEET and use a local agent plan on mobile', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await onboard(page, 'commerce', 'class10', 'exploring');
  await page.getByRole('button', { name: 'Compare careers', exact: true }).click();
  await page.getByRole('tab', { name: /03 Browse All/ }).click();
  await page.getByLabel('Search careers').fill('Physician / Medical Doctor');
  await page.getByRole('button', { name: 'Select Direction', exact: true }).first().click();
  await page.goto('/#roadmap');
  await expect(
    page.getByRole('heading', { name: 'Routes towards Physician / Medical Doctor' })
  ).toBeVisible();
  await expect(page.getByText(/NEET/i).first()).toBeVisible();
  await page.getByRole('button', { name: 'Switch to dark theme' }).click();
  const result = await new AxeBuilder({ page }).withTags(WCAG).analyze();
  expect(result.violations.map((v) => ({ id: v.id, nodes: v.nodes.map((n) => n.target) }))).toEqual(
    []
  );
  await expect
    .poll(() => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth))
    .toBe(true);
  await page.goto('/#agent');
  await page
    .getByRole('textbox', { name: 'Message for the AI Career Agent' })
    .fill('Build a realistic weekly action plan.');
  await page.getByRole('button', { name: 'Send' }).click();
  await expect(page.getByText(/AI unavailable; showing the local fallback/)).toBeVisible();
  const chat = await page.evaluate(
    () => JSON.parse(localStorage.getItem('careeros_career_dna_v1')!).agentMessages
  );
  expect(chat.at(-1)).toMatchObject({ sender: 'agent', source: 'fallback' });
  expect(chat.at(-1).content).not.toMatch(/FastAPI|backend engineer/i);
});

test('direct workspace links never give a new student an engineering goal or sample identity', async ({
  page,
}) => {
  await page.goto('/#dashboard');
  await expect(page.getByRole('button', { name: 'Compare careers', exact: true })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Your career workspace' })).toBeVisible();
  await page.goto('/#roadmap');
  await expect(
    page.getByRole('heading', { name: 'Choose a direction at your own pace' })
  ).toBeVisible();
  await expect(page.getByText('Optional legacy technology pathway')).toHaveCount(0);
});

test('a law student rehearses an interview and tracks a personal application without sending it', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await onboard(page, 'humanities', 'pg', 'law');
  await page.goto('/#profile');
  await page
    .getByLabel('Your practice answer')
    .fill(
      'My goal was to explain a public rule. I researched the source, asked for feedback, and noted a limitation.'
    );
  await page.getByRole('button', { name: 'Review practice answer' }).click();
  await expect(page.getByText(/Structure signals: 4\/4 detected/)).toBeVisible();
  await page.goto('/#opportunities');
  await expect(page.getByRole('heading', { name: 'Official discovery directory' })).toBeVisible();
  await page.getByRole('button', { name: 'Add Personal Listing' }).click();
  await page.getByLabel('Role / Event Title *').fill('My practice application');
  await page.getByLabel('Category', { exact: true }).selectOption('Internship');
  const today = await page.evaluate(() => {
    const now = new Date();
    return [
      now.getFullYear(),
      String(now.getMonth() + 1).padStart(2, '0'),
      String(now.getDate()).padStart(2, '0'),
    ].join('-');
  });
  await page.getByLabel('Deadline (Optional)').fill(today);
  await page.getByRole('button', { name: 'Save to Local Tracker' }).click();
  const status = page.getByLabel('Application status for My practice application');
  await status.selectOption('Preparing');
  const notes = page.getByLabel('Application notes for My practice application');
  await notes.fill('Check the host and eligibility before sending anything.');
  await page.reload();
  await expect(status).toHaveValue('Preparing');
  await expect(notes).toHaveValue('Check the host and eligibility before sending anything.');
  await expect(page.getByText(/Due today/).first()).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
    true
  );
});

test('a Class 10 student compares future subject combinations without changing the saved assessment', async ({
  page,
}) => {
  await onboard(page, 'undecided', 'class10', 'exploring');
  await page.goto('/#discover');
  await page.getByRole('tab', { name: /02 Compare/ }).click();
  await page
    .getByText('What if I choose a different stream after Class 10?', { exact: true })
    .click();
  await page.getByLabel('Career for stream comparison').selectOption('physician');
  await page.getByLabel('Stream to explore (A)').selectOption('pcm');
  await page.getByLabel('Stream to explore (B)').selectOption('pcb');
  await page
    .getByLabel('Possible subjects (B), separated by commas')
    .fill('Physics, Chemistry, Biology, English');
  await expect(page.getByRole('group', { name: 'Option A', exact: true })).toContainText(
    'Not yet in this plan: Biology, English'
  );
  await expect(page.getByRole('group', { name: 'Option B', exact: true })).toContainText(
    'Exam and admission verification required'
  );
  const dna = await page.evaluate(() =>
    JSON.parse(localStorage.getItem('careeros_career_dna_v1')!)
  );
  expect(dna.guidance).toMatchObject({ stage: 'class10', stream: 'undecided', subjects: [] });
  expect(dna.targetTrackId).toBe('exploring');
});

test('a student completes the 5-minute Quick Finder and reaches Top 3 matches and Roadmap', async ({
  page,
}) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Find My Career (5 min)' }).click();
  await expect(page.getByRole('heading', { name: 'Quick Career Check-in' })).toBeVisible();
  await page.getByLabel('Current educational stage').selectOption('class10');
  await page.getByLabel('Academic stream (or Undecided)').selectOption('pcb');
  const healthGroup = page.locator('fieldset', {
    hasText: 'Understanding biology, medicine, health',
  });
  await healthGroup.locator('label', { hasText: '5' }).click();
  await page.getByRole('button', { name: 'Biology', exact: true }).click();
  await page.getByRole('button', { name: 'Low-cost / Govt', exact: true }).click();
  await page.getByRole('button', { name: 'See My Top 3 Matches' }).click();
  await expect(page.getByRole('heading', { name: 'Your Top 3 Matches' })).toBeVisible();
  await expect(page.getByText('#1 Top Match')).toBeVisible();
  await page.getByRole('button', { name: 'Choose & Roadmap' }).first().click();
  await expect(page.getByRole('heading', { name: /Routes towards/ })).toBeVisible();
  const accessibility = await new AxeBuilder({ page }).withTags(WCAG).analyze();
  expect(accessibility.violations).toEqual([]);
});
