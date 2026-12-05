import type { LessonContent } from '../schema';
import { day15 } from './day15';

/**
 * Day 23 — Special situations: level crossings, emergency vehicles, road
 * works, tunnels, ice, snow and fog. The drive is Combe Lane in thick fog.
 */
export const day23: LessonContent = {
  day: 23,
  world: 4,
  title: 'Special situations',
  subtitle: 'Level crossings, blue lights, road works, tunnels and fog',
  sceneId: 'devon',
  checks: 'devon',
  rules: [291, 293, 299, 219, 223, 288, 126, 228, 229, 230, 234, 235, 236],

  briefing: [
    {
      title: 'Level crossings',
      say: 'Level crossings. A steady amber light, then twin flashing red lights and an alarm. You must obey the flashing red lights. If a train goes by and the lights keep flashing, you keep waiting: another one is coming. And never drive onto a crossing until the road is clear on the other side.',
      points: ['Flashing red lights: you MUST stop (rule 293)', 'Train passed, lights still flashing? Keep waiting', 'Never stop on a crossing; only go when the exit is clear (291)'],
      diagram: 'level-crossing'
    },
    {
      title: 'If you break down on a crossing',
      say: 'If you ever break down on a level crossing, get everybody out and well clear first. Then use the railway telephone to tell the signal operator. The car can be replaced; people can’t.',
      points: ['Everyone out and clear, straight away (rule 299)', 'Use the railway telephone', 'Move the car only if there’s time and you’re told to'],
      diagram: 'breakdown'
    },
    {
      title: 'Blue lights and buses',
      say: 'Blue lights and sirens: don’t panic. Let them through when you can do it safely and legally. Don’t brake hard, don’t mount the kerb, and don’t jump a red light for them. And give way to a bus signalling to pull out, if it’s safe.',
      points: ['Look and listen early (rule 219)', 'Pull over when safe; never through a red light', 'Let buses pull out when you can (223)'],
      diagram: 'emergency-vehicle'
    },
    {
      title: 'Road works and tunnels',
      say: 'Road works: you must not exceed a temporary speed limit, and those cameras are often average speed ones. In a tunnel, dipped headlights, at least a two second gap, and if you stop in a queue, leave five metres to the car in front.',
      points: ['Temporary speed limits are the law (rule 288)', 'Get in lane early; no lane-hopping', 'Tunnels: dipped lights, 2-second gap, 5 m when stopped (126)'],
      diagram: 'two-second'
    },
    {
      title: 'Ice, snow and fog',
      say: 'Snow and ice: only drive if you must. Clear every window, the lights and the number plates first. Stopping distances can be ten times longer, so do everything gently. In fog, slow down, use dipped headlights, and use fog lights only when you can’t see much more than a hundred metres. Today’s drive is Combe Lane in the fog.',
      points: ['Clear all snow and ice before setting off (229)', 'Stopping distances up to 10× longer on ice (230)', 'Fog: slow down, dipped lights; fog lights only under 100 m visibility (235, 236)'],
      diagram: 'night-lights'
    }
  ],

  test: {
    ...day15.test!,
    intro: 'Test drive. Combe Lane, and it’s a real pea-souper this morning. Headlights on before you go, and follow the lane.',
    conditions: { weather: 'fog' }
  },

  quiz: [
    {
      id: 'd23q1',
      question: 'You’re waiting at a level crossing. A train has passed but the red lights keep flashing. What should you do?',
      options: ['Cross carefully', 'Keep waiting: another train is coming', 'Phone the signal operator', 'Drive round the barrier'],
      answer: 1,
      explain: 'Rule 293: if a train passes and the lights continue to flash, you MUST continue to wait, as another train is coming.',
      rules: [293]
    },
    {
      id: 'd23q2',
      question: 'Your car breaks down on a level crossing. What should you do first?',
      options: ['Try to restart the engine', 'Get everyone out of the car and clear of the crossing', 'Phone your breakdown company', 'Put on your hazard lights and wait'],
      answer: 1,
      explain: 'Rule 299: get everyone out of the vehicle and clear of the crossing immediately, then use the railway telephone.',
      rules: [299]
    },
    {
      id: 'd23q3',
      question: 'An ambulance with blue lights is behind you as you wait at a red light. What should you do?',
      options: ['Go through the red light to let it pass', 'Mount the kerb', 'Stay where you are unless you can move safely and legally', 'Brake hard'],
      answer: 2,
      explain: 'Rule 219: let it pass when you can do so safely and legally. Don’t go through a red light or mount the kerb.',
      rules: [219]
    },
    {
      id: 'd23q4',
      question: 'When may you use front or rear fog lights?',
      options: ['Whenever it’s dark', 'When visibility is seriously reduced, generally under 100 metres', 'In any rain', 'On motorways at night'],
      answer: 1,
      explain: 'Rule 236: you MUST NOT use fog lights unless visibility is seriously reduced, as they dazzle other road users and can hide your brake lights.',
      rules: [236]
    },
    {
      id: 'd23q5',
      question: 'How much longer can stopping distances be on icy roads?',
      options: ['Twice as long', 'Up to ten times as long', 'The same', 'Five per cent longer'],
      answer: 1,
      explain: 'Rule 230: stopping distances can be ten times greater than on dry roads.',
      rules: [230]
    }
  ]
};
