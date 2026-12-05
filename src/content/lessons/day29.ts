import type { LessonContent, TestLeg } from '../schema';
import { day07 } from './day07';
import { day13 } from './day13';
import { day17 } from './day17';

/**
 * Day 29 — BOSS: the Grand Tour. One test in three legs: Little Ashby,
 * Mill Town, then the Devon dual carriageway. Faults carry over between
 * legs, and the whole thing is marked as one drive.
 */
const MILL_TOWN: TestLeg = {
  ...day13.test!,
  sceneId: 'millTown',
  checks: 'millTown',
  title: 'Leg 2: Mill Town',
  intro: 'Leg two: Mill Town. Mind the cyclists. Move off when you’re ready.',
  showMe: { at: { x0: -154, x1: -144, z0: 90, z1: 130 }, control: 'horn', ask: 'When it’s safe to do so, can you show me how you’d operate the horn?' }
};

const DEVON: TestLeg = {
  ...day17.test!,
  sceneId: 'devon',
  checks: 'devon',
  title: 'Leg 3: the A386 and the A30',
  intro: 'Last leg: the A386, Okement Cross, and the A30 dual carriageway. Watch for the slow lorry. Move off when it’s safe.'
};

export const day29: LessonContent = {
  day: 29,
  world: 4,
  title: 'FINAL BOSS: The Grand Tour',
  subtitle: 'Town, Mill Town and the Devon run, marked as one test',
  sceneId: 'town',
  checks: 'town',
  boss: true,
  badge: 'grand-tour',
  rules: [97, 159, 163, 167, 185, 213, 150],

  briefing: [
    {
      title: 'The Grand Tour',
      say: 'Right. The last real test. Three places, one result. We start in Little Ashby, where you first drove. Then Mill Town and its cyclists. Then the A30, at seventy. I mark it all as one test: fifteen driving faults across the lot, and no serious or dangerous ones.',
      points: ['Leg 1: Little Ashby', 'Leg 2: Mill Town', 'Leg 3: the A386 and A30 dual carriageway'],
      diagram: 'grand-tour'
    },
    {
      title: 'How it works',
      say: 'Faults carry over between legs. If you’d fail on a leg, the test ends there. There’s a tell me question before we start, a show me on the way, and the sat nav does the directions.',
      points: ['Faults add up across all three legs', '15 driving faults in total, no serious or dangerous', 'Tell me, show me, and sat nav throughout'],
      diagram: 'boss'
    }
  ],

  test: {
    ...day07.test!,
    intro: 'The Grand Tour. Leg one: Little Ashby. Follow the sat nav. But first, a tell me question.',
    satnav: true,
    tellMe: true,
    legs: [MILL_TOWN, DEVON]
  },

  quiz: [
    {
      id: 'd29q1',
      question: 'You’re overtaking a lorry on a dual carriageway. When should you move back into the left lane?',
      options: ['As soon as your rear bumper passes its cab', 'When you can see it in your interior mirror, without cutting in', 'Immediately after passing its front', 'Never: stay in the right lane'],
      answer: 1,
      explain: 'Rule 163: move back to the left as soon as you can, but don’t cut in. Seeing it in your interior mirror is a good guide.',
      rules: [163]
    },
    {
      id: 'd29q2',
      question: 'What’s the national speed limit for a car on a dual carriageway?',
      options: ['50 mph', '60 mph', '70 mph', '80 mph'],
      answer: 2,
      explain: 'Rule 124: 70 mph on dual carriageways and motorways for cars, 60 mph on single carriageways, unless signs say otherwise.',
      rules: [124]
    },
    {
      id: 'd29q3',
      question: 'How much room should you leave when passing a cyclist at up to 30 mph?',
      options: ['At least 50 cm', 'At least 1.5 metres', 'At least 3 metres', 'Just enough not to touch'],
      answer: 1,
      explain: 'Rule 163: leave at least 1.5 metres when overtaking people cycling at speeds of up to 30 mph, and more at higher speeds.',
      rules: [163]
    }
  ]
};
