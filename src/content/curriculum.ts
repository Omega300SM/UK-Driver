import type { CurriculumDay, WorldInfo, LessonContent } from './schema';
import { day01 } from './lessons/day01';
import { day02 } from './lessons/day02';
import { day03 } from './lessons/day03';
import { day04 } from './lessons/day04';
import { day05 } from './lessons/day05';
import { day06 } from './lessons/day06';
import { day07 } from './lessons/day07';
import { day08 } from './lessons/day08';
import { day09 } from './lessons/day09';
import { day10 } from './lessons/day10';
import { day11 } from './lessons/day11';
import { day12 } from './lessons/day12';
import { day13 } from './lessons/day13';
import { day14 } from './lessons/day14';
import { day15 } from './lessons/day15';
import { day16 } from './lessons/day16';
import { day17 } from './lessons/day17';
import { day18 } from './lessons/day18';
import { day19 } from './lessons/day19';
import { day20 } from './lessons/day20';
import { day21 } from './lessons/day21';
import { day22 } from './lessons/day22';
import { day23 } from './lessons/day23';
import { day24 } from './lessons/day24';
import { day25 } from './lessons/day25';
import { day26 } from './lessons/day26';
import { day27 } from './lessons/day27';
import { day28 } from './lessons/day28';
import { day29 } from './lessons/day29';
import { day30 } from './lessons/day30';

export const WORLDS: WorldInfo[] = [
  { id: 1, name: 'Foundations', tagline: 'Controls, the left, signs and junctions', pin: { x: 112, y: 172 }, place: 'Little Ashby, Leicestershire' },
  { id: 2, name: 'Town Driving', tagline: 'Roundabouts, crossings and rush hour', pin: { x: 104, y: 118 }, place: 'Mill Town, Greater Manchester' },
  { id: 3, name: 'Country & High Speed', tagline: 'Lanes, weather, motorways and night', pin: { x: 62, y: 236 }, place: 'The run to the Devon coast' },
  { id: 4, name: 'Expert', tagline: 'Hazards, the law, mock tests and the Grand Tour', pin: { x: 170, y: 206 }, place: 'London and the Home Counties' }
];

const titles: Array<[number, 1 | 2 | 3 | 4, string, boolean?]> = [
  [1, 1, 'Cockpit drill and controls'],
  [2, 1, 'Moving off, stopping and MSM'],
  [3, 1, 'Driving on the left'],
  [4, 1, 'Speed limits and cameras'],
  [5, 1, 'Road signs and markings'],
  [6, 1, 'Junctions and emerging'],
  [7, 1, 'BOSS: Market Town Test', true],
  [8, 2, 'Roundabouts I'],
  [9, 2, 'Roundabouts II (and the magic one)'],
  [10, 2, 'Pedestrian crossings'],
  [11, 2, 'Lights, box junctions and bus lanes'],
  [12, 2, 'Parking and manoeuvres'],
  [13, 2, 'Vulnerable road users'],
  [14, 2, 'BOSS: Rush Hour', true],
  [15, 3, 'Country lanes and passing places'],
  [16, 3, 'Stopping distances and weather'],
  [17, 3, 'Dual carriageways and overtaking'],
  [18, 3, 'Motorways I'],
  [19, 3, 'Motorways II: smart motorways'],
  [20, 3, 'Night driving and lights'],
  [21, 3, 'BOSS: Motorway Run to the Coast', true],
  [22, 4, 'Hazard perception'],
  [23, 4, 'Special situations'],
  [24, 4, 'The law'],
  [25, 4, 'Eco, EV and warning lights'],
  [26, 4, 'Independent driving and show me, tell me'],
  [27, 4, 'Mock theory test'],
  [28, 4, 'Mock practical test'],
  [29, 4, 'FINAL BOSS: The Grand Tour', true],
  [30, 4, 'Graduation']
];

const LESSONS: Record<number, LessonContent> = { 1: day01, 2: day02, 3: day03, 4: day04, 5: day05, 6: day06, 7: day07, 8: day08, 9: day09, 10: day10, 11: day11, 12: day12, 13: day13, 14: day14, 15: day15, 16: day16, 17: day17, 18: day18, 19: day19, 20: day20, 21: day21, 22: day22, 23: day23, 24: day24, 25: day25, 26: day26, 27: day27, 28: day28, 29: day29, 30: day30 };

export const CURRICULUM: CurriculumDay[] = titles.map(([day, world, title, boss]) => ({
  day,
  world,
  title,
  boss: !!boss,
  available: !!LESSONS[day]
}));

export const TOTAL_DAYS = CURRICULUM.length;

export function getLesson(day: number): LessonContent | undefined {
  return LESSONS[day];
}
