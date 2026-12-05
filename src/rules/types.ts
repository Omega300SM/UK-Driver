export type Severity = 'minor' | 'serious' | 'dangerous';
export type MirrorId = 'interior' | 'left' | 'right';
export type Side = 'left' | 'right';
export type SignalState = Side | 'off';
export type Gear = 'P' | 'R' | 'D';

/** Events emitted by the sim/controls and consumed by the rules engine. Times are seconds. */
export type DriveEvent =
  | { type: 'mirror'; t: number; which: MirrorId }
  | { type: 'shoulder'; t: number; side: Side }
  | { type: 'signal'; t: number; state: SignalState }
  | { type: 'seatbelt'; t: number; on: boolean }
  | { type: 'handbrake'; t: number; on: boolean }
  | { type: 'gear'; t: number; gear: Gear }
  | { type: 'horn'; t: number; speed: number }
  | {
      type: 'moveOff';
      t: number;
      /** Moving off from a parked position (at the kerb or with the handbrake on), not pulling away in traffic. */
      fromParked?: boolean;
    }
  | { type: 'stop'; t: number }
  /** A timed test ran out of time before the finish. */
  | { type: 'timeUp'; t: number }
  /** Vehicle safety questions on the practical test: a 'tell me' before driving, a 'show me' while driving. */
  | { type: 'tellMe'; t: number; ok: boolean }
  | { type: 'showMe'; t: number; ok: boolean }
  /** Started to reverse (from stationary). */
  | { type: 'reverse'; t: number }
  | { type: 'kerb'; t: number; speed: number }
  | { type: 'collision'; t: number; speed: number; what: string }
  | {
      type: 'tick';
      t: number;
      dt: number;
      /** m/s, signed (negative = reversing). */
      speed: number;
      /** m/s² (negative = slowing). */
      accel: number;
      limitMph: number;
      /** Heading in radians. */
      heading: number;
      /** Distance travelled since the last tick (m). */
      dist: number;
      /** +ve when the car centre is on the wrong side of a lane centre line (m); null when no lane. */
      wrongSideBy: number | null;
      handbrake: boolean;
      throttle: number;
      /** Town-only situation facts (computed by the drive screen from the layout and traffic). */
      passingObstruction?: boolean;
      /** Distance to an oncoming car while passing an obstruction on your side (m). */
      oncomingM?: number | null;
      /** Gap between your car's side and a parked vehicle you're passing (m). */
      clearance?: number | null;
      /** On a road section with a solid white line nearest you. */
      inDoubleWhite?: boolean;
      /** Driving into a no-entry road. */
      inNoEntry?: boolean;
      /** Well below the limit on a clear road with no reason to be slow. */
      undulySlow?: boolean;
      /** On or near a roundabout (signals there are judged by rule 186, not "cancel after use"). */
      onRoundabout?: boolean;
      /** Going anticlockwise on a roundabout. */
      rbWrongWay?: boolean;
      /** On the painted centre of a mini-roundabout (id), if any. */
      onMiniCentre?: string | null;
      /** Driving along a bus lane during its hours (rule 141). */
      inBusLane?: boolean;
      /** Fast roads (Week 3): seconds behind the vehicle ahead in your lane (null when none near). */
      followGapS?: number | null;
      /** Lane number on a multi-lane carriageway (1 = left), and whether the lane to your left is clear. */
      laneNo?: number | null;
      leftLaneClear?: boolean;
      /** Catching up a slower vehicle in your own lane (so you're overtaking, not hogging). */
      overtaking?: boolean;
      inHardShoulder?: boolean;
      inClosedLane?: boolean;
      onMotorway?: boolean;
      /** Driving against the flow on a one-way carriageway. */
      wrongWayCarriageway?: boolean;
      /** Advisory speed for a slow zone you're in (sharp bends), mph. */
      slowZoneMph?: number | null;
      /** Stopped on a motorway carriageway, not in a queue. */
      stoppedOnMotorway?: boolean;
      /** Lights and conditions. */
      lights?: 'off' | 'dipped' | 'main';
      dark?: boolean;
      wet?: boolean;
      poorVisibility?: boolean;
      /** Main beam with someone close ahead or coming towards you. */
      dazzling?: boolean;
    }
  | {
      /** Moved from one lane to another on a multi-lane carriageway (or between a slip road and the main carriageway). */
      type: 'laneChange';
      t: number;
      dir: Side;
      from: string;
      to: string;
    }
  | {
      /** Joined the main carriageway from a slip road. */
      type: 'merge';
      t: number;
      /** Seconds before a vehicle behind in lane 1 would reach you (Infinity if none closing). */
      ttcBehind: number;
      /** Gap to the vehicle ahead in lane 1 (m). */
      gapAhead: number;
      speed: number;
      /** Crossed the solid white line before the merge area. */
      crossedSolid: boolean;
    }
  | {
      /** Passed a slower vehicle on its left (in a lane to its left). */
      type: 'undertake';
      t: number;
    }
  | {
      /** Reversed on a motorway (including the hard shoulder and slip roads). */
      type: 'motorwayReverse';
      t: number;
    }
  | {
      /** The front of the car crossed a stop line at signals or a pedestrian crossing. */
      type: 'stopLine';
      t: number;
      line: string;
      /** 'signals' for a junction; otherwise the crossing kind. */
      kind: 'signals' | 'zebra' | 'pelican' | 'puffin' | 'toucan' | 'patrol' | 'informal';
      /** What the lights showed (null at a zebra). */
      aspect: 'green' | 'amber' | 'red' | 'redAmber' | 'flashAmber' | null;
      /** Distance (m) from the line when the lights turned amber, and our speed then (m/s). */
      amberAt: { dist: number; speed: number } | null;
      /** People on the crossing, and whether any were in or close to our path. */
      pedsOn: number;
      pedInPath: boolean;
      /** Someone waiting at the kerb of a zebra. */
      pedWaiting: boolean;
    }
  | {
      /** Overtook a cyclist or horse rider: closest side-to-side gap (m) and top speed while alongside (m/s). */
      type: 'passVulnerable';
      t: number;
      kind: 'bike' | 'horse';
      gap: number;
      speed: number;
    }
  | {
      /** Stopped with part of the car on a pedestrian crossing (rule 192). */
      type: 'blockCrossing';
      t: number;
      crossing: string;
    }
  | {
      /** Stopped inside a yellow box junction (rule 174). */
      type: 'boxStop';
      t: number;
      box: string;
      signal: SignalState;
    }
  | {
      /** Crossed the give way line onto a roundabout. */
      type: 'rbEnter';
      t: number;
      rb: string;
      arm: string;
      signal: SignalState;
      /** For two-lane entries: which lane the car entered from. */
      lane: 'left' | 'right' | null;
      mini: boolean;
    }
  | {
      /** Left a roundabout. turn = angle travelled round (rad): ~π/2 first exit, ~π ahead, ~3π/2 right. */
      type: 'rbExit';
      t: number;
      rb: string;
      fromArm: string;
      toArm: string;
      turn: number;
      signalAtEntry: SignalState;
      signalAtExit: SignalState;
      lane: 'left' | 'right' | null;
      mini: boolean;
    }
  | {
      /** A completed turn (heading changed by roughly 90°). */
      type: 'turn';
      t: number;
      dir: Side;
      /** When the turn started (s). */
      startT: number;
      /** Indicator state when the turn started. */
      signalAtStart: SignalState;
    }
  | {
      /** The front of the car crossed a junction's give way or stop line. */
      type: 'emerge';
      t: number;
      junction: string;
      kind: 'giveway' | 'stop';
      /** Lowest speed (m/s) in the last few metres before the line. */
      minSpeed: number;
    }
  | {
      /** You were in another car's path at a junction. ttc = seconds before it would have reached you. */
      type: 'conflict';
      t: number;
      ttc: number;
      junction: string;
      /** Roundabout conflicts are judged under rule 185. */
      roundabout?: boolean;
    }
  | {
      type: 'finish';
      t: number;
      handbrake: boolean;
      gear: Gear;
      /** Where the car was pulled up, when the lesson asked for a pull-up on the left. */
      pullUp?: { onYellow: 'double' | 'single' | null; nearJunctionM: number | null; onDoubleWhite: boolean; kerbGap: number; onZigzag?: boolean; inBusLane?: boolean; onSchoolZigzag?: boolean };
      /** For a parking manoeuvre: how well the car finished in the space. */
      parked?: ParkResult;
    };

export interface ParkResult {
  kind: 'bay' | 'parallel';
  /** Whole car within the bay lines / the gap. */
  inside: boolean;
  /** Angle from straight (rad). */
  angleErr: number;
  /** Parallel: gap from the nearside to the kerb (m). */
  kerbGap: number | null;
  /** Bay: reversed in (rule 201: reverse in, drive out). */
  reversedIn: boolean;
}

export interface Fault {
  code: string;
  severity: Severity;
  /** DVSA-style category, e.g. "Observation – moving off". */
  category: string;
  /** What Maggie says about it (kind, specific). */
  message: string;
  /** Highway Code rule numbers. */
  rules: number[];
  t: number;
}

export type MPS = number;
export const MPH_PER_MPS = 2.236936;
export const mph = (mps: MPS) => Math.abs(mps) * MPH_PER_MPS;
