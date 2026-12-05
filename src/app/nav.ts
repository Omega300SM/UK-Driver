import { show } from './router';
import { LessonSession } from './session';
import { getLesson } from '../content/curriculum';
import { onboardingScreen } from './screens/onboarding';
import { homeScreen } from './screens/home';
import { settingsScreen } from './screens/settings';
import { briefingScreen } from './screens/briefing';
import { drillScreen } from './screens/drill';
import { driveScreen } from './screens/drive';
import { quizScreen } from './screens/quiz';
import { debriefScreen } from './screens/debrief';
import { theoryScreen } from './screens/theory';
import { certificateScreen } from './screens/certificate';
import type { LessonContent } from '../content/schema';

export let activeSession: LessonSession | null = null;

export function goOnboarding(): void {
  show(onboardingScreen());
}

export function goHome(): void {
  activeSession = null;
  show(homeScreen());
}

export function goSettings(back: () => void = goHome): void {
  show(settingsScreen(back));
}

export function startLesson(day: number): void {
  const lesson = getLesson(day);
  if (!lesson) return;
  activeSession = new LessonSession(lesson);
  runStage(activeSession);
}

/** The full DVSA-length mock theory test: practice only, never saved as a day. */
export const MOCK_THEORY: LessonContent = {
  day: 99,
  world: 4,
  title: 'Full mock theory test',
  subtitle: '50 questions, 57 minutes, pass mark 43',
  sceneId: 'town',
  checks: 'town',
  briefing: [],
  theory: {
    intro: 'Fifty questions, fifty-seven minutes, and you need forty-three to pass. No feedback until the end, same as the real thing. Skip anything you’re unsure of and come back to it.',
    count: 50,
    minutes: 57,
    passMark: 43
  },
  quiz: [],
  rules: []
};

export function startMockTheory(): void {
  activeSession = new LessonSession(MOCK_THEORY, { practice: true });
  activeSession.jump('theory');
  runStage(activeSession);
}

export function runStage(s: LessonSession): void {
  activeSession = s;
  switch (s.stage) {
    case 'briefing':
      return show(briefingScreen(s));
    case 'drill':
      return show(drillScreen(s));
    case 'guided':
    case 'free':
    case 'test':
    case 'hazards':
      return show(driveScreen(s, s.stage));
    case 'quiz':
      return show(quizScreen(s));
    case 'theory':
      return show(theoryScreen(s));
    case 'debrief':
      return show(debriefScreen(s));
    case 'certificate':
      return show(certificateScreen(s));
  }
}

export function next(s: LessonSession): void {
  s.advance();
  runStage(s);
}
