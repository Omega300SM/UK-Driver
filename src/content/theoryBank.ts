import type { QuizQuestion } from './schema';
import { CURRICULUM, getLesson } from './curriculum';

/**
 * The question bank for mock theory tests: every quiz question from the
 * lessons before `day` (or all lessons when `day` is past the end), once each.
 */
export function theoryBank(day: number): QuizQuestion[] {
  const seen = new Set<string>();
  const out: QuizQuestion[] = [];
  for (const d of CURRICULUM) {
    if (d.day >= day) continue;
    for (const q of getLesson(d.day)?.quiz ?? []) {
      if (seen.has(q.id)) continue;
      seen.add(q.id);
      out.push(q);
    }
  }
  return out;
}

/** A fair spread of questions: shuffle (seeded) and take the first n. */
export function pickQuestions(bank: QuizQuestion[], n: number, seed: number): QuizQuestion[] {
  let x = seed % 2147483647 || 1;
  const rnd = () => ((x = (x * 48271) % 2147483647) - 1) / 2147483646;
  const a = [...bank];
  for (let k = a.length - 1; k > 0; k--) {
    const j = Math.floor(rnd() * (k + 1));
    [a[k], a[j]] = [a[j], a[k]];
  }
  return a.slice(0, Math.min(n, a.length));
}
