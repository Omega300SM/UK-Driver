import type { TestTally } from './dvsa';

/** All scoring weights in one place (see PLAN.md §3). */
export const WEIGHTS = {
  test: 0.6,
  quiz: 0.25,
  guided: 0.15,
  perMinor: 4,
  perSerious: 30,
  passMark: 80
};

export interface LessonInputs {
  tally: TestTally;
  quizCorrect: number;
  quizTotal: number;
  /** 0..1 share of guided steps completed. */
  guidedCompletion: number;
  /**
   * Lessons marked on a test of knowledge instead of a drive (hazard
   * perception, mock theory): its percentage stands in for the drive.
   */
  exam?: { pct: number; passed: boolean };
}

export interface LessonResult {
  testPct: number;
  quizPct: number;
  guidedPct: number;
  scorePct: number;
  passed: boolean;
  stars: 0 | 1 | 2 | 3;
  xp: number;
}

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

export function testPercent(t: TestTally): number {
  if (t.dangerous > 0) return 0;
  return clamp(100 - t.minors * WEIGHTS.perMinor - t.serious * WEIGHTS.perSerious, 0, 100);
}

export function scoreLesson(i: LessonInputs, firstPass = false): LessonResult {
  const testPct = i.exam ? clamp(i.exam.pct, 0, 100) : testPercent(i.tally);
  const quizPct = i.quizTotal ? (100 * i.quizCorrect) / i.quizTotal : 100;
  const guidedPct = 100 * clamp(i.guidedCompletion, 0, 1);
  const scorePct = Math.round(testPct * WEIGHTS.test + quizPct * WEIGHTS.quiz + guidedPct * WEIGHTS.guided);
  const passed = scorePct >= WEIGHTS.passMark && (i.exam ? i.exam.passed : i.tally.passed);

  let stars: LessonResult['stars'] = 0;
  if (passed) {
    stars = 1;
    const good = i.exam ? testPct >= 85 : i.tally.minors <= 3;
    const perfect = i.exam ? testPct >= 95 : i.tally.minors === 0;
    if (good && quizPct >= 75) stars = 2;
    if (perfect && quizPct === 100) stars = 3;
  }
  const xp = passed ? 100 + 50 * stars + (firstPass ? 25 : 0) : 20; // a little XP for trying
  return { testPct, quizPct, guidedPct, scorePct, passed, stars, xp };
}

/** The knowledge-test part of a lesson, if it has one and no drive. */
export function examScore(p: {
  hazards?: { spotted: number; total: number; passPct: number };
  theory?: { correct: number; total: number; passMark: number };
}): { pct: number; passed: boolean } | undefined {
  const parts: Array<{ pct: number; passed: boolean }> = [];
  if (p.theory) {
    const pct = p.theory.total ? (100 * p.theory.correct) / p.theory.total : 0;
    parts.push({ pct, passed: p.theory.correct >= p.theory.passMark });
  }
  if (p.hazards) {
    const pct = p.hazards.total ? (100 * p.hazards.spotted) / p.hazards.total : 0;
    parts.push({ pct, passed: pct >= p.hazards.passPct });
  }
  if (!parts.length) return undefined;
  // Like the real theory test: both parts must be passed.
  return { pct: parts.reduce((a, b) => a + b.pct, 0) / parts.length, passed: parts.every((x) => x.passed) };
}
