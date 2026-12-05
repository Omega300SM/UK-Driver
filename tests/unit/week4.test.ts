import { describe, it, expect } from 'vitest';
import { examScore, scoreLesson } from '../../src/scoring/lessonScore';
import { tally } from '../../src/scoring/dvsa';
import { theoryBank, pickQuestions } from '../../src/content/theoryBank';

import { getLesson } from '../../src/content/curriculum';
import { LessonSession } from '../../src/app/session';
import { TELL_ME } from '../../src/content/showMeTellMe';

describe('Week 4 scoring', () => {
  it('both parts of the theory test must be passed', () => {
    expect(examScore({ theory: { correct: 22, total: 25, passMark: 22 }, hazards: { spotted: 4, total: 6, passPct: 66 } })!.passed).toBe(true);
    expect(examScore({ theory: { correct: 25, total: 25, passMark: 22 }, hazards: { spotted: 3, total: 6, passPct: 66 } })!.passed).toBe(false);
    expect(examScore({ theory: { correct: 21, total: 25, passMark: 22 }, hazards: { spotted: 6, total: 6, passPct: 66 } })!.passed).toBe(false);
    expect(examScore({})).toBeUndefined();
  });
  it('an exam lesson is scored on the exam, not the (empty) drive', () => {
    const exam = examScore({ hazards: { spotted: 6, total: 6, passPct: 66 } });
    const r = scoreLesson({ tally: tally([]), quizCorrect: 4, quizTotal: 4, guidedCompletion: 1, exam });
    expect(r).toMatchObject({ passed: true, stars: 3, scorePct: 100 });
    const miss = scoreLesson({ tally: tally([]), quizCorrect: 4, quizTotal: 4, guidedCompletion: 1, exam: examScore({ hazards: { spotted: 2, total: 6, passPct: 66 } }) });
    expect(miss.passed).toBe(false);
  });
});

describe('Mock theory', () => {
  it('draws only from earlier days, once each, with enough for the full 50', () => {
    const b27 = theoryBank(27);
    expect(new Set(b27.map((q) => q.id)).size).toBe(b27.length);
    expect(b27.every((q) => !/^d2[7-9]|^d30/.test(q.id))).toBe(true);
    expect(theoryBank(99).length).toBeGreaterThanOrEqual(50);
    expect(theoryBank(27).length).toBeGreaterThanOrEqual(25);
  });
  it('picks a seeded, repeatable spread', () => {
    const bank = theoryBank(99);
    const a = pickQuestions(bank, 50, 7).map((q) => q.id);
    expect(a).toEqual(pickQuestions(bank, 50, 7).map((q) => q.id));
    expect(new Set(a).size).toBe(50);
    expect(a).not.toEqual(pickQuestions(bank, 50, 8).map((q) => q.id));
  });
});

describe('Week 4 lessons', () => {
  it('days 22–30 are all available, with the right stages', () => {
    const stages = (d: number) => new LessonSession(getLesson(d)!).stages;
    expect(stages(22)).toEqual(['briefing', 'hazards', 'quiz', 'debrief']);
    expect(stages(27)).toEqual(['briefing', 'theory', 'hazards', 'debrief']);
    expect(stages(29)).toEqual(['briefing', 'test', 'quiz', 'debrief']);
    expect(stages(30)).toEqual(['briefing', 'quiz', 'certificate']);
  });
  it('the Grand Tour changes map for each leg', () => {
    const s = new LessonSession(getLesson(29)!);
    expect(s.legLesson().sceneId).toBe('town');
    s.leg = 1;
    expect(s.legLesson().sceneId).toBe('millTown');
    expect(s.legLesson().test!.showMe?.control).toBe('horn');
    s.leg = 2;
    expect(s.legLesson()).toMatchObject({ sceneId: 'devon', checks: 'devon' });
    expect(s.legsLeft).toBe(0);
  });
  it('every tell me question has three distinct options', () => {
    for (const q of TELL_ME) expect(new Set(q.options).size).toBe(3);
  });
});
