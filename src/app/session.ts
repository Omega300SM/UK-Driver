import type { LessonContent } from '../content/schema';
import type { Fault } from '../rules/types';
import type { Frame } from '../rules/recorder';

export type Stage = 'briefing' | 'drill' | 'guided' | 'free' | 'test' | 'theory' | 'hazards' | 'quiz' | 'debrief' | 'certificate';

export interface FaultClip {
  fault: Fault;
  frames: Frame[];
}

/** One run through a lesson. Lives only in memory; results go to the save. */
export class LessonSession {
  stages: Stage[];
  index = 0;
  guidedCompletion = 0;
  testFaults: Fault[] = [];
  clips: FaultClip[] = [];
  testEndedEarly = false;
  quizCorrect = 0;
  quizTotal = 0;
  /** Seat belt carries over from the drill into the guided drive. */
  beltOn = false;
  /** Grand Tour: which leg of the test we're on, and the faults from earlier legs. */
  leg = 0;
  priorLegFaults: Fault[] = [];
  /** Hazard perception: hazards spotted out of the clips shown. */
  hazardSpotted = 0;
  hazardTotal = 0;
  /** Which hazard clip is playing. */
  hazardIndex = 0;
  /** Per-clip results, for the debrief. */
  hazardResults: Array<{ id: string; spotted: boolean; reactS?: number; tooMany: boolean }> = [];
  /** Mock theory test: answers right out of questions asked. */
  theoryCorrect = 0;
  theoryTotal = 0;

  /** Practice runs (the full mock theory) go home afterwards and save nothing but a best score. */
  readonly practice: boolean;

  constructor(
    readonly lesson: LessonContent,
    opts: { practice?: boolean } = {}
  ) {
    this.practice = !!opts.practice;
    this.stages = [
      'briefing',
      ...(lesson.drill ? (['drill'] as Stage[]) : []),
      ...(lesson.guided ? (['guided'] as Stage[]) : []),
      ...(lesson.free ? (['free'] as Stage[]) : []),
      ...(lesson.test ? (['test'] as Stage[]) : []),
      // The real theory test: multiple choice first, then hazard perception.
      ...(lesson.theory ? (['theory'] as Stage[]) : []),
      ...(lesson.hazards ? (['hazards'] as Stage[]) : []),
      ...(lesson.quiz.length ? (['quiz'] as Stage[]) : []),
      lesson.graduation ? 'certificate' : 'debrief'
    ];
    // Boss levels have no guided drive; they don't lose marks for it.
    if (!lesson.guided) this.guidedCompletion = 1;
  }

  /** The lesson as the current leg of the test sees it (the Grand Tour changes map between legs). */
  legLesson(): LessonContent {
    const l = this.lesson;
    const legs = l.test?.legs ?? [];
    if (!l.test || this.leg === 0 || this.leg > legs.length) return l;
    const leg = legs[this.leg - 1];
    return { ...l, sceneId: leg.sceneId, checks: leg.checks, test: { ...leg, legs, satnav: l.test.satnav } };
  }

  /** Legs still to drive after the current one. */
  get legsLeft(): number {
    return (this.lesson.test?.legs?.length ?? 0) - this.leg;
  }

  get stage(): Stage {
    return this.stages[this.index];
  }

  advance(): Stage {
    this.index = Math.min(this.index + 1, this.stages.length - 1);
    return this.stage;
  }

  jump(stage: Stage): void {
    const i = this.stages.indexOf(stage);
    if (i >= 0) this.index = i;
  }

  /** Retry the test (and quiz) without redoing the briefing. */
  resetForRetest(): void {
    this.testFaults = [];
    this.priorLegFaults = [];
    this.leg = 0;
    this.clips = [];
    this.testEndedEarly = false;
    this.quizCorrect = 0;
    this.quizTotal = 0;
    this.hazardSpotted = this.hazardTotal = this.hazardIndex = 0;
    this.hazardResults = [];
    this.theoryCorrect = this.theoryTotal = 0;
    this.jump(this.lesson.test ? 'test' : this.lesson.theory ? 'theory' : 'hazards');
  }
}
