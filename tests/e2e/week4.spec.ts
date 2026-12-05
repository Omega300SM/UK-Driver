import { test, expect, type Page } from '@playwright/test';
import { ROUTES } from './routes';
import { ROUTES2 } from './routes2';
import { ROUTES3 } from './routes3';

/**
 * Week 4: hazard perception, the mock theory tests, show me / tell me with a
 * sat nav, the three-leg Grand Tour, and graduation.
 */
/** Driving (and hazard clips) are landscape-only; the menus and the theory test work both ways. */
const landscapeOnly = (page: Page) => {
  const v = page.viewportSize()!;
  test.skip(v.width < v.height, 'Driving is landscape-only');
};
test.setTimeout(900_000);

async function ready(page: Page, extra?: (s: any) => void) {
  await page.goto('/?e2e=1');
  await page.evaluate((fn) => {
    const s = (window as any).__DE.app.save;
    s.onboarded = true;
    s.settings.tiltOffered = true;
    s.settings.sprint = true;
    if (fn) new Function('s', fn)(s);
    (window as any).__DE.persist();
  }, extra ? `(${extra.toString()})(s)` : null);
  await page.goto('/?e2e=1');
}

async function open(page: Page, day: number, stage: string) {
  await page.evaluate(
    ([d, st]) => {
      const de = (window as any).__DE;
      de.startLesson(d);
      de.session.jump(st);
      de.runStage(de.session);
    },
    [day, stage] as const
  );
}

async function answerQuiz(page: Page) {
  await expect(page.getByTestId('quiz')).toBeVisible();
  const n = await page.evaluate(() => (window as any).__DE.session.lesson.quiz.length);
  for (let i = 0; i < n; i++) {
    await page.locator('[data-correct="true"]').first().click();
    await page.getByTestId('quiz-next').click();
  }
}

/** Watch every hazard clip and tap the hazard as soon as it's in view. */
async function spotHazards(page: Page) {
  const n = await page.evaluate(() => (window as any).__DE.session.lesson.hazards.clips.length);
  for (let k = 0; k < n; k++) {
    await page.waitForFunction(() => !!(window as any).__drive && !document.querySelector('[data-testid=hazard-over]'));
    await page.evaluate(() => (window as any).__drive.setTimeScale(3));
    await page.waitForFunction(() => (window as any).__drive.hazardVisible(), null, { timeout: 60_000 });
    // Let it develop for a moment, then tap it.
    await page.waitForTimeout(400);
    expect(await page.evaluate(() => (window as any).__drive.tapHazard())).toBe(true);
    await expect(page.getByTestId('hazard-over')).toHaveAttribute('data-spotted', 'true', { timeout: 60_000 });
    await page.getByTestId('next-clip').click();
  }
}

/** Drive a test route with the scripted good driver, answering tell me / show me on the way. */
async function driveTest(page: Page, route: unknown[], opts: { tellMe?: boolean; endsWith?: 'test-over' | 'leg-over' } = {}) {
  await page.waitForFunction(() => !!(window as any).__drive);
  if (opts.tellMe) {
    await expect(page.getByTestId('tell-me')).toBeVisible();
    await page.locator('[data-tellme-correct="true"]').click();
  }
  await page.evaluate((st) => {
    const d = (window as any).__drive;
    d.setTimeScale(5);
    d.run(st);
  }, route);
  const end = opts.endsWith ?? 'test-over';
  const t0 = Date.now();
  while (Date.now() - t0 < 540_000) {
    const st = await page.evaluate((e) => {
      const d = (window as any).__drive;
      const pending = d?.showMePending ?? null;
      if (pending) d.act[pending]();
      return { over: !!document.querySelector(`[data-testid=${e}]`), f: d?.rules.faults.map((f: { code: string }) => f.code) };
    }, end);
    if ((globalThis as any).process?.env?.ROUTE_DEBUG) console.log(JSON.stringify(st));
    if (st.over) return;
    await page.waitForTimeout(1000);
  }
  throw new Error('the scripted drive did not finish');
}

async function faults(page: Page) {
  return page.evaluate(() => ({
    faults: (window as any).__DE.session.testFaults.map((f: { code: string }) => f.code),
    early: (window as any).__DE.session.testEndedEarly
  }));
}

test('Day 22: spot every hazard, pass the quiz, earn Hazard Hawk', async ({ page }) => {
  landscapeOnly(page);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await ready(page);
  await open(page, 22, 'hazards');
  await spotHazards(page);
  await answerQuiz(page);
  const debrief = page.getByTestId('debrief');
  await expect(debrief).toHaveAttribute('data-passed', 'true');
  await expect(page.getByTestId('hazard-score')).toContainText('6/6');
  expect(await page.evaluate(() => (window as any).__DE.app.save.badges)).toContain('hazard-hawk');
  expect(errors).toEqual([]);
});

test('Day 22: tapping like a woodpecker scores nothing', async ({ page }) => {
  landscapeOnly(page);
  await ready(page);
  await open(page, 22, 'hazards');
  await page.waitForFunction(() => !!(window as any).__drive);
  const box = (await page.locator('canvas').first().boundingBox())!;
  for (let i = 0; i < 12; i++) await page.mouse.click(box.x + box.width * (0.2 + i * 0.05), box.y + box.height / 2);
  await expect(page.getByTestId('hazard-banner')).toContainText('Too many taps');
  await page.evaluate(() => (window as any).__drive.setTimeScale(4));
  await expect(page.getByTestId('hazard-over')).toHaveAttribute('data-spotted', 'false', { timeout: 60_000 });
});

test('Day 27: mock theory (25 questions) then hazard perception, both passed', async ({ page }) => {
  landscapeOnly(page);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await ready(page);
  await open(page, 27, 'theory');
  await expect(page.getByTestId('theory-clock')).toContainText('29:');
  // Skip the first question, answer the rest, then come back to it.
  await page.getByTestId('theory-skip').click();
  for (let i = 0; i < 24; i++) await page.locator('[data-correct="true"]').first().click();
  await expect(page.getByText('Question 1 of 25')).toBeVisible();
  await page.locator('[data-correct="true"]').first().click();
  await expect(page.getByTestId('theory-result')).toHaveAttribute('data-passed', 'true');
  await page.getByTestId('theory-next').click();
  await spotHazards(page);
  await expect(page.getByTestId('debrief')).toHaveAttribute('data-passed', 'true');
  await expect(page.getByTestId('theory-score')).toContainText('25/25');
  expect(errors).toEqual([]);
});

test('Full mock theory from the home screen: 50 questions, saves a best score', async ({ page }) => {
  await ready(page, (s) => (s.days[21] = { bestScore: 90, stars: 2, passed: true, attempts: 1 }));
  await page.getByTestId('mock-theory').click();
  await expect(page.getByTestId('theory-clock')).toContainText('57:');
  for (let i = 0; i < 50; i++) await page.locator(i < 6 ? '[data-correct="false"]' : '[data-correct="true"]').first().click();
  // 44 out of 50: over the pass mark of 43.
  await expect(page.getByTestId('theory-result')).toHaveAttribute('data-passed', 'true');
  await page.getByTestId('theory-next').click();
  await expect(page.getByTestId('mock-theory')).toContainText('Best 44/50');
});

test('Day 23: Combe Lane in fog, no faults', async ({ page }) => {
  landscapeOnly(page);
  await ready(page);
  await open(page, 23, 'test');
  await driveTest(page, [{ act: 'lights' }, ...ROUTES3[15]]);
  expect(await faults(page)).toEqual({ faults: [], early: false });
});

for (const [day, route] of [
  [24, ROUTES2[10]],
  [25, ROUTES[6]]
] as const) {
  test(`Day ${day}: the test drive passes with no faults`, async ({ page }) => {
  landscapeOnly(page);
    await ready(page);
    await open(page, day, 'test');
    await driveTest(page, route as unknown[]);
    expect(await faults(page)).toEqual({ faults: [], early: false });
  });
}

test('Day 26: sat nav, tell me and show me (wipers), no faults', async ({ page }) => {
  landscapeOnly(page);
  await ready(page);
  await open(page, 26, 'test');
  await driveTest(page, ROUTES[7], { tellMe: true });
  await expect(page.getByTestId('satnav')).toBeVisible();
  expect(await faults(page)).toEqual({ faults: [], early: false });
});

test('Day 26: a wrong tell me answer is a driving fault', async ({ page }) => {
  landscapeOnly(page);
  await ready(page);
  await open(page, 26, 'test');
  await page.waitForFunction(() => !!(window as any).__drive);
  await page.locator('[data-tellme-correct="false"]').first().click();
  expect(await page.evaluate(() => (window as any).__drive.rules.faults.map((f: { code: string }) => f.code))).toEqual(['tell-me']);
});

test('Day 28: mock practical round the Magic Roundabout, no faults', async ({ page }) => {
  landscapeOnly(page);
  await ready(page);
  await open(page, 28, 'test');
  await driveTest(page, ROUTES2[9], { tellMe: true });
  expect(await faults(page)).toEqual({ faults: [], early: false });
});

test('Day 29: the Grand Tour, three legs in three maps, no faults', async ({ page }) => {
  landscapeOnly(page);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await ready(page);
  await open(page, 29, 'test');
  await driveTest(page, ROUTES[7], { tellMe: true, endsWith: 'leg-over' });
  await page.getByTestId('next-leg').click();
  await driveTest(page, ROUTES2[13], { endsWith: 'leg-over' });
  await page.getByTestId('next-leg').click();
  await driveTest(page, ROUTES3[17]);
  expect(await faults(page)).toEqual({ faults: [], early: false });
  await page.getByTestId('to-quiz').click();
  await answerQuiz(page);
  await expect(page.getByTestId('debrief')).toHaveAttribute('data-passed', 'true');
  expect(await page.evaluate(() => (window as any).__DE.app.save.badges)).toContain('grand-tour');
  expect(errors).toEqual([]);
});

test('Day 30: graduation ends with a certificate', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await ready(page);
  await open(page, 30, 'quiz');
  await answerQuiz(page);
  const grad = page.getByTestId('graduation');
  await expect(grad).toHaveAttribute('data-passed', 'true');
  await expect(page.getByTestId('certificate')).toHaveAttribute('data-graduated', 'true');
  await page.locator('.cert-name').fill('Sam Learner');
  const download = page.waitForEvent('download');
  await page.getByTestId('cert-share').click();
  expect((await download).suggestedFilename()).toBe('drive-england-certificate.png');
  expect(await page.evaluate(() => (window as any).__DE.app.save.badges)).toContain('graduate');
  expect(errors).toEqual([]);
});
