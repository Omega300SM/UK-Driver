import type { LessonContent } from '../schema';
import { day06 } from './day06';

/**
 * Day 25 — Eco driving, electric cars and looking after the car: smooth
 * driving, no idling, charging safely, tyres and warning lights.
 */
export const day25: LessonContent = {
  day: 25,
  world: 4,
  title: 'Eco, EV and warning lights',
  subtitle: 'Smooth, cheap, clean, and knowing what the dashboard is telling you',
  sceneId: 'town',
  checks: 'town',
  rules: [123, 239, 1006],

  briefing: [
    {
      title: 'Drive like there’s an egg under the pedal',
      say: 'Eco driving is just good driving. Look well ahead, so you can ease off early instead of braking hard. Smooth with the accelerator, keep to the limit, and don’t carry junk in the boot or a roof box you’re not using. It saves fuel, and it’s safer.',
      points: ['Plan ahead: ease off early, brake less', 'Smooth acceleration, steady speed', 'Lose weight and drag: empty boot, no roof box'],
      diagram: 'eco-driving'
    },
    {
      title: 'Don’t sit there idling',
      say: 'The Highway Code says you mustn’t leave an engine running unnecessarily while parked on the road. If you’re waiting, switch off. Many cars do it for you at the lights now.',
      points: ['No unnecessary idling when stationary (rule 123)', 'Switch off if you’ll be waiting', 'Stop-start does it at the lights'],
      diagram: 'eco-driving'
    },
    {
      title: 'Electric cars',
      say: 'An electric car is an automatic, very quick off the line and very quiet, so watch for people who can’t hear you coming. Regenerative braking slows you when you lift off. When you charge, park close to the charger, and don’t leave the cable where people will trip over it.',
      points: ['Quiet: pedestrians may not hear you', 'Lifting off slows you (regenerative braking)', 'Charging: park close, keep cables tidy, use a warning sign (rule 239)'],
      diagram: 'eco-driving'
    },
    {
      title: 'Tyres and checks',
      say: 'Tyres need at least one point six millimetres of tread across the middle three-quarters, all the way round. Check the pressures when they’re cold, using the figures in the handbook. Lights, brakes, steering, wipers and mirrors: keep them all working.',
      points: ['Tread at least 1.6 mm (Annex 6)', 'Pressures from the handbook, tyres cold', 'No cuts or bulges'],
      diagram: 'warning-lights'
    },
    {
      title: 'Warning lights',
      say: 'Dashboard lights are colour coded like traffic lights. Red means stop as soon as it’s safe and find out why: oil pressure, brakes, engine temperature. Amber means get it checked soon. Green and blue are just telling you something’s on.',
      points: ['Red: stop when safe and investigate', 'Amber: get it checked soon', 'Green / blue: information (main beam is blue)'],
      diagram: 'warning-lights'
    }
  ],

  test: {
    ...day06.test!,
    intro: 'Test drive. Church Street. Smooth as you like today: I’m watching the fuel gauge as well as you. Move off when it’s safe.'
  },

  quiz: [
    {
      id: 'd25q1',
      question: 'What is the minimum legal tread depth for car tyres?',
      options: ['1 mm', '1.6 mm across the central three-quarters, all the way round', '2 mm on the edges', '3 mm'],
      answer: 1,
      explain: 'Annex 6: at least 1.6 mm across the central three-quarters of the tread, around the entire circumference.',
      rules: [1006]
    },
    {
      id: 'd25q2',
      question: 'A red warning light comes on while you’re driving. What should you do?',
      options: ['Ignore it until your next service', 'Stop as soon as it’s safe and find out what it means', 'Speed up to get home quicker', 'Turn the radio off'],
      answer: 1,
      explain: 'Annex 6: if a warning light comes on, find out why. A red light usually means stop as soon as it’s safe.',
      rules: [1006]
    },
    {
      id: 'd25q3',
      question: 'Which of these saves the most fuel?',
      options: ['Accelerating hard to get up to speed quickly', 'Planning ahead so you can slow down gently and brake less', 'Driving in a low gear', 'Keeping a roof box on all year'],
      answer: 1,
      explain: 'Looking well ahead lets you ease off early instead of braking, which saves fuel and is safer.',
      rules: [123]
    },
    {
      id: 'd25q4',
      question: 'You’re parked on the road waiting for a friend. What should you do with the engine?',
      options: ['Leave it running to keep warm', 'Switch it off: you shouldn’t leave it running unnecessarily', 'Rev it now and then', 'It doesn’t matter'],
      answer: 1,
      explain: 'Rule 123: you MUST NOT leave a vehicle’s engine running unnecessarily while it’s stationary on a public road.',
      rules: [123]
    },
    {
      id: 'd25q5',
      question: 'When should you check your tyre pressures?',
      options: ['After a long motorway drive', 'When the tyres are cold', 'Only at the MOT', 'When it’s raining'],
      answer: 1,
      explain: 'Check and adjust pressures when the tyres are cold, using the figures in the vehicle handbook.',
      rules: [1006]
    }
  ]
};
