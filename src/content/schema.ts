import type { Rect, SignKind, SignPlacement } from '../world/layout';
import type { Conditions } from '../world/conditions';

/**
 * Content schema. Lessons, quizzes and rule references are pure data so they
 * can be reviewed and updated without touching the engine.
 */

export type WorldId = 1 | 2 | 3 | 4;

/** A Highway Code rule reference, verified against gov.uk (see NEEDS_REVIEW.md). */
export interface RuleRef {
  /** Numeric key. The 2022 hierarchy rules H1–H3 use 901–903 with a `label`. */
  rule: number;
  /** Shown instead of the number (e.g. "H2"). */
  label?: string;
  title: string;
  /** Faithful one-line paraphrase. Words in capitals mirror the Code's MUST / MUST NOT. */
  summary: string;
  url: string;
}


/** Inline SVG diagram ids drawn by `src/ui/diagrams.ts`. */
export type DiagramId =
  | 'dsssm'
  | 'pedals'
  | 'mirrors'
  | 'msm'
  | 'moveoff'
  | 'normal-stop'
  | 'road-position'
  | 'meeting'
  | 'speed-limits'
  | 'sign-shapes'
  | 'road-lines'
  | 'yellow-lines'
  | 'giveway-stop'
  | 'emerging'
  | 'turn-right'
  | 'boss'
  | 'roundabout-giveway'
  | 'roundabout-signals'
  | 'roundabout-lanes'
  | 'magic'
  | 'zebra'
  | 'signal-crossings'
  | 'lights-sequence'
  | 'box-junction'
  | 'bus-lane'
  | 'bay-park'
  | 'parallel-park'
  | 'hierarchy'
  | 'passing-distances'
  | 'h2-junction'
  | 'rush-hour'
  | 'stopping-distances'
  | 'two-second'
  | 'lane-discipline'
  | 'overtake'
  | 'motorway-join'
  | 'smart-motorway'
  | 'night-lights'
  | 'devon-run'
  | 'hazard-perception'
  | 'level-crossing'
  | 'emergency-vehicle'
  | 'breakdown'
  | 'drink-drive'
  | 'new-drivers'
  | 'eco-driving'
  | 'warning-lights'
  | 'satnav'
  | 'theory-test'
  | 'practical-test'
  | 'grand-tour'
  | 'graduation'
  | 'none';

/** A road sign drawn from the procedural sign set. */
export interface SignRef {
  kind: SignKind;
  value?: number;
  caption?: string;
  /** Words on the sign (e.g. bus lane hours). */
  text?: string;
  /** Exits for a roundabout map sign. */
  map?: SignPlacement['map'];
}

export interface BriefingSlide {
  title: string;
  /** What Maggie says (also shown as subtitles). */
  say: string;
  /** Short bullet points shown on the slide. */
  points: string[];
  diagram: DiagramId;
  /** Signs shown alongside (or instead of) the diagram. */
  signs?: SignRef[];
}

/**
 * A trigger the guided drive waits for. The lesson runner resolves these
 * against live car/control state.
 */
export type Trigger =
  | 'seatbelt.on'
  | 'brake.held'
  | 'gear.D'
  | 'gear.P'
  | 'gear.R'
  | 'handbrake.off'
  | 'handbrake.on'
  | 'mirror.interior'
  | 'mirror.left'
  | 'mirror.right'
  | 'shoulder.right'
  | 'shoulder.left'
  | 'signal.right'
  | 'signal.left'
  | 'signal.off'
  | 'moving'
  | 'stopped'
  | 'wipers.on'
  | 'lights.dipped'
  | 'lights.main'
  | 'look.right'
  | 'look.left'
  | 'turned.left'
  | 'turned.right'
  | `speedAbove.${number}`
  | `zone.${string}`
  | `rbEnter.${string}`
  | `rbExit.${string}`
  | `line.${string}`
  | `parkedIn.${string}`
  | `passed.${string}`
  | `marker.${string}`
  | `stoppedAt.${string}`;

export interface GuidedStep {
  say: string;
  await: Trigger;
  /** Shown if the player hasn't done it after a while. */
  nudge?: string;
  /** Pointer to highlight a HUD control (data-hud id). */
  highlight?: string;
  /** Controlled stop: shout "Stop!", then report the reaction time and stopping distance. */
  emergencyStop?: boolean;
}

export interface QuizQuestion {
  id: string;
  question: string;
  /** Optional sign shown with the question. */
  sign?: SignRef;
  options: string[];
  answer: number;
  explain: string;
  rules: number[];
}

export interface DrillItem {
  id: 'doors' | 'seat' | 'steering' | 'seatbelt' | 'mirrors';
  label: string;
  say: string;
  done: string;
}

export interface TestDirection {
  /** Given when the car first enters this area. */
  at: Rect;
  say: string;
  /** Show this marker from now on (e.g. where to pull up). */
  marker?: string;
}

export type TrafficLevel = 'none' | 'light' | 'busy';

/** A one-off AI car released when the player reaches an area (e.g. to meet them in a narrow street). */
export interface ScriptedCar {
  when: Rect;
  from: { x: number; z: number; heading: number };
  speed: number;
  /** Stop and wait here if the way ahead is blocked by the player. */
  colour?: number;
  /** A cyclist or horse rider instead of a car (keeps to `speed`). */
  kind?: RoadUserKind;
  /** Hazard perception: this is the developing hazard the player should tap. */
  hazard?: boolean;
}

export type RoadUserKind = 'car' | 'bike' | 'horse' | 'lorry' | 'tractor';

export interface DriveSetup {
  start?: { x: number; z: number; heading: number };
  traffic?: TrafficLevel;
  scripted?: ScriptedCar[];
  /** Green route-hint dashes. */
  hint?: Array<[number, number]>;
  /** Start parked at the kerb with belt off, handbrake on, in P (true), or ready to go. */
  parked?: boolean;
  /** Time of day and weather (Week 3 onwards). */
  conditions?: Conditions;
}

/**
 * Hazard perception clip: a short scripted drive (the car drives itself) in
 * one of the maps. One scripted road user is the developing hazard; the player
 * taps it on screen once it starts to develop.
 */
export interface HazardClip {
  id: string;
  title: string;
  sceneId: SceneId;
  start: { x: number; z: number; heading: number };
  /** Where the car drives: x, z, speed (m/s; 0 = stop there). */
  route: Array<[number, number, number]>;
  traffic?: TrafficLevel;
  conditions?: Conditions;
  /** The developing hazard (released when the car reaches `when`). */
  hazard: ScriptedCar;
  others?: ScriptedCar[];
  /** Clip length in seconds of game time. */
  lengthS: number;
  /** Maggie's explanation afterwards: what developed, and what you'd do. */
  explain: string;
  rules: number[];
}

export type SceneId = 'carPark' | 'town' | 'millTown' | 'devon';
export type ChecksId = 'carPark' | 'town' | 'millTown' | 'devon';

/** A "show me" question asked while driving: the player operates the control. */
export interface ShowMe {
  /** Asked when the car first enters this area. */
  at: Rect;
  control: 'lights' | 'horn' | 'wipers';
  /** Defaults to the DVSA wording for that control. */
  ask?: string;
}

/** One stage of a multi-map test (the Grand Tour). */
export interface TestLeg extends DriveSetup {
  sceneId: SceneId;
  checks: ChecksId;
  /** Shown between legs ("On to Mill Town"). */
  title: string;
  intro: string;
  directions: TestDirection[];
  finishMarker: string;
  finishSay: string;
  timeLimitS: number;
  pullUp?: boolean;
  showMe?: ShowMe;
}

export interface LessonContent {
  day: number;
  world: WorldId;
  title: string;
  subtitle: string;
  sceneId: SceneId;
  /** Which rule set marks the drives. */
  checks: ChecksId;
  boss?: boolean;
  briefing: BriefingSlide[];
  drill?: { intro: string; items: DrillItem[]; outro: string };
  guided?: { intro: string; steps: GuidedStep[]; outro: string } & DriveSetup;
  free?: { intro: string; hints: string[] } & DriveSetup;
  /** Hazard perception clips (Days 22 and 27). Scored like a test. */
  hazards?: { intro: string; clips: HazardClip[]; /** % of hazards to spot to pass this part. */ passPct: number };
  /** Mock theory test (Day 27): questions drawn from every lesson's quiz. */
  theory?: { intro: string; count: number; minutes: number; passMark: number };
  /** Graduation day: ends with the certificate instead of a result. */
  graduation?: boolean;
  /** The driving test. Lessons without one (hazards, theory, graduation) leave it out. */
  test?: {
    intro: string;
    directions: TestDirection[];
    /** Marker id the candidate must stop at to finish. */
    finishMarker: string;
    finishSay: string;
    timeLimitS: number;
    /** Judge where they pulled up (yellow lines, near junctions). */
    pullUp?: boolean;
    /** Show a countdown; running out of time before the finish is a fault. */
    timed?: boolean;
    /** The finish is a parking manoeuvre into the finish marker (bay or gap). */
    manoeuvre?: 'bay' | 'parallel';
    /** A "tell me" question before moving off (wrong answer: a driving fault). */
    tellMe?: boolean;
    /** A "show me" question while driving. */
    showMe?: ShowMe;
    /** Directions come from a sat nav panel instead of Maggie (independent driving). */
    satnav?: boolean;
    /** Further legs in other maps after this one (the Grand Tour). */
    legs?: TestLeg[];
  } & DriveSetup;
  quiz: QuizQuestion[];
  /** Rules this lesson cites; used in briefing and debrief. */
  rules: number[];
  badge?: string;
}

export interface CurriculumDay {
  day: number;
  world: WorldId;
  title: string;
  boss?: boolean;
  /** True when the lesson content exists in this build. */
  available: boolean;
}

export interface WorldInfo {
  id: WorldId;
  name: string;
  tagline: string;
  /** Pin on the stylised England map (viewBox 0 0 200 270). */
  pin: { x: number; y: number };
  place: string;
}
