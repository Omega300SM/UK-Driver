import type { HazardClip } from './schema';
import { STARTS, HEADINGS } from '../world/scenes/townLayout';
import { MT_STARTS, MT_HEADINGS } from '../world/scenes/millTownLayout';
import { DV_HEADINGS, CX, AH } from '../world/scenes/devonLayout';

/**
 * Hazard perception clips. Each is a short self-driving run through one of
 * the three maps, reusing road users from earlier lessons. One of them is
 * the developing hazard: something that would make you slow down, stop or
 * change direction (as DVSA defines it). Tap it once it starts to develop.
 */
const A1 = CX + AH / 2;

/** Little Ashby, Mill Lane southbound: a car comes up the hill as you reach the parked cars on your side. */
export const MILL_LANE_SOUTH: HazardClip = {
  id: 'mill-lane-south',
  title: 'Parked cars on Mill Lane',
  sceneId: 'town',
  start: STARTS.millSouth(-82),
  route: [
    [38.1, -100, 7],
    [40.3, -111, 5],
    [40.3, -125, 5],
    [38.1, -134, 5],
    [38.1, -150, 3],
    [38.1, -156, 0]
  ],
  hazard: { when: { x0: 30, x1: 50, z0: -125, z1: -108 }, from: { x: 41.9, z: -228, heading: HEADINGS.N }, speed: 8, colour: 0x2e5c8a },
  lengthS: 17,
  explain:
    'The parked cars are on your side, and a car was coming up the hill towards them. It has priority, so the hazard is that car: hold back before the gap until it has passed.',
  rules: [163]
};

/** Little Ashby, Mill Lane northbound: the same street from the other end, with a quicker car. */
export const MILL_LANE_NORTH: HazardClip = {
  id: 'mill-lane-north',
  title: 'Oncoming car, narrow street',
  sceneId: 'town',
  start: STARTS.millNorth(-296),
  route: [
    [41.9, -266, 7],
    [41.9, -252, 3],
    [41.9, -247, 0]
  ],
  hazard: { when: { x0: 38, x1: 46, z0: -292, z1: -276 }, from: { x: 38.1, z: -196, heading: HEADINGS.S }, speed: 8, colour: 0xb8352f },
  lengthS: 15,
  explain: 'A car was coming down Mill Lane as you reached the parked cars on your side. You’d slow and wait for it before pulling out round them.',
  rules: [163]
};

/** Mill Town: a cyclist just round the corner. */
export const CYCLIST: HazardClip = {
  id: 'cyclist',
  title: 'Cyclist round the corner',
  sceneId: 'millTown',
  start: MT_STARTS.millWest(-118),
  route: [
    [-132, 1.9, 7],
    [-142, 1.9, 5],
    [-146.4, 2.7, 3.5],
    [-148.1, 6, 3.5],
    [-148.1, 18, 5],
    [-148.1, 30, 3.4],
    [-148.1, 70, 3.4]
  ],
  hazard: { when: { x0: -154, x1: -146, z0: 6, z1: 16 }, from: { x: -147.0, z: 34, heading: MT_HEADINGS.N }, speed: 3.5, kind: 'bike' },
  lengthS: 16,
  explain: 'A cyclist just ahead after the turn. Hang back, then pass only when you can give at least 1.5 metres, more at speed (rule 163).',
  rules: [163, 212, 213]
};

/** Mill Town: a horse rider on the same road. */
export const HORSE: HazardClip = {
  id: 'horse',
  title: 'Horse rider',
  sceneId: 'millTown',
  start: MT_STARTS.millWest(-118),
  route: [
    [-132, 1.9, 7],
    [-142, 1.9, 5],
    [-146.4, 2.7, 3.5],
    [-148.1, 6, 3.5],
    [-148.1, 22, 4],
    [-148.1, 30, 2.3],
    [-148.1, 70, 2.3]
  ],
  hazard: { when: { x0: -154, x1: -146, z0: 6, z1: 16 }, from: { x: -147.2, z: 40, heading: MT_HEADINGS.N }, speed: 2.4, kind: 'horse' },
  lengthS: 16,
  explain: 'A horse rider ahead. Slow right down to 10 mph or less, be patient, and pass wide and slow, at least 2 metres, only when it’s safe (rule 215).',
  rules: [215]
};

/** Devon, Combe Lane: a van coming the other way on a single-track lane. */
export const LANE_VAN: HazardClip = {
  id: 'lane-van',
  title: 'Van on a single-track lane',
  sceneId: 'devon',
  start: { x: 620, z: 446, heading: DV_HEADINGS.N },
  route: [
    [620, 480, 7],
    [620, 506, 4],
    [620.6, 514, 3],
    [622.6, 521, 2.5],
    [623.1, 528, 0]
  ],
  hazard: { when: { x0: 610, x1: 630, z0: 456, z1: 500 }, from: { x: 620, z: 650, heading: DV_HEADINGS.S }, speed: 7, colour: 0xe8e4da },
  lengthS: 18,
  explain: 'A van coming towards you on a lane only wide enough for one. The passing place was on your left, so you pull into it and let the van by (rule 155).',
  rules: [155]
};

/** Devon, the A386: a tractor ahead, much slower than you. */
export const TRACTOR: HazardClip = {
  id: 'tractor',
  title: 'Slow tractor on the A-road',
  sceneId: 'devon',
  start: { x: A1, z: 1060, heading: DV_HEADINGS.N },
  route: [
    [A1, 1110, 15],
    [A1, 1150, 8],
    [A1, 1500, 5.4]
  ],
  hazard: { when: { x0: CX, x1: CX + AH + 3, z0: 1050, z1: 1080 }, from: { x: A1, z: 1122, heading: DV_HEADINGS.N }, speed: 5.5, kind: 'tractor' },
  lengthS: 16,
  explain: 'You were closing fast on a slow tractor. Ease off early and keep a safe gap; only overtake when you can see it’s clear far enough ahead (rules 162 to 167).',
  rules: [126, 162, 167]
};

/** The same van, at night. */
export const NIGHT_VAN: HazardClip = { ...LANE_VAN, id: 'night-van', title: 'Headlights on a dark lane', conditions: { time: 'night' }, explain: 'At night, the first sign of the van is its headlights. Dip yours, and pull into the passing place on your left (rules 115 and 155).', rules: [115, 155] };

/** Rain on Mill Lane. */
export const WET_MILL_LANE: HazardClip = { ...MILL_LANE_NORTH, id: 'wet-mill-lane', title: 'Oncoming car in the rain', conditions: { weather: 'rain' }, rules: [163, 227] };

/** Dusk, a cyclist. */
export const DUSK_CYCLIST: HazardClip = { ...CYCLIST, id: 'dusk-cyclist', title: 'Cyclist at dusk', conditions: { time: 'dusk' } };

export const DAY22_CLIPS = [MILL_LANE_SOUTH, CYCLIST, LANE_VAN, HORSE, TRACTOR, MILL_LANE_NORTH];
export const DAY27_CLIPS = [WET_MILL_LANE, DUSK_CYCLIST, NIGHT_VAN, TRACTOR, MILL_LANE_SOUTH, HORSE];
