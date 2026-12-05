import type { LessonContent } from '../schema';
import { day10 } from './day10';

/**
 * Day 24 — The law: licences, insurance, MOT and tax, drink and drugs,
 * phones, penalty points and the new drivers rule. The drive is the Mill
 * Town crossings route, marked as usual.
 */
export const day24: LessonContent = {
  day: 24,
  world: 4,
  title: 'The law',
  subtitle: 'Documents, drink, drugs, phones and points',
  sceneId: 'millTown',
  checks: 'millTown',
  rules: [1003, 95, 96, 149, 1005, 90, 91, 286],

  briefing: [
    {
      title: 'Before you turn the key',
      say: 'Before you drive any car you must have a licence for it, insurance, at least third party, and the car must be taxed. Once it’s three years old it needs an MOT every year. If it’s kept off the road, you can declare it SORN instead of taxing it.',
      points: ['Licence, insurance (third party minimum), tax', 'MOT once a car is 3 years old', 'Off the road? Declare SORN'],
      diagram: 'practical-test'
    },
    {
      title: 'Learners',
      say: 'As a learner you must display L plates front and back, and your supervisor must be at least twenty-one and have held a full licence for three years. No motorways unless you’re with an approved instructor in a dual-controlled car.',
      points: ['L plates front and back', 'Supervisor 21+, full licence for 3 years', 'Motorways only with an approved instructor'],
      diagram: 'none'
    },
    {
      title: 'Drink and drugs',
      say: 'In England the limit is thirty-five micrograms of alcohol in a hundred millilitres of breath. But there’s no safe amount: it slows your reactions and makes you overconfident, and it can still be in you the next morning. Drugs and some medicines too. If in doubt, don’t drive.',
      points: ['Breath 35 µg/100 ml, blood 80 mg/100 ml (rule 95)', 'No safe amount; it lasts into the morning', 'You MUST NOT drive on drugs (96)'],
      diagram: 'drink-drive'
    },
    {
      title: 'Phones',
      say: 'You must not use a hand-held phone while driving, and that includes sitting in a queue at the lights. It’s six points and a two hundred pound fine. For a new driver, six points means your licence goes.',
      points: ['No hand-held phone, even stopped in traffic (149)', '6 points and £200', 'Hands-free is legal but still distracting'],
      diagram: 'new-drivers'
    },
    {
      title: 'New drivers and accidents',
      say: 'For two years after you pass, six points and your licence is revoked. Back to L plates and both tests again. And if you’re ever in a collision, you must stop, and give your details. If you can’t, report it to the police within twenty-four hours.',
      points: ['6+ points within 2 years of passing: licence revoked', 'Collision: you MUST stop and give details (286)', 'Can’t? Report to the police within 24 hours'],
      diagram: 'new-drivers'
    }
  ],

  test: {
    ...day10.test!,
    intro: 'Test drive. Mill Town again, and I’ve left my phone in the glovebox where it belongs. Move off when you’re ready.'
  },

  quiz: [
    {
      id: 'd24q1',
      question: 'What is the legal breath alcohol limit for drivers in England?',
      options: ['22 µg per 100 ml', '35 µg per 100 ml', '50 µg per 100 ml', '80 µg per 100 ml'],
      answer: 1,
      explain: 'Rule 95: in England and Wales the breath limit is 35 micrograms per 100 millilitres (blood: 80 mg per 100 ml). Scotland’s is lower.',
      rules: [95]
    },
    {
      id: 'd24q2',
      question: 'When can you use a hand-held mobile phone in your car?',
      options: ['When stopped at traffic lights', 'In slow-moving traffic', 'When parked safely with the engine off, or to call 999 or 112 in a genuine emergency when it’s unsafe or impractical to stop', 'Never, under any circumstances'],
      answer: 2,
      explain: 'Rule 149: you MUST NOT use a hand-held phone while driving, including when stopped in traffic. Stop somewhere safe first. Calling 999 or 112 in a genuine emergency is the exception.',
      rules: [149]
    },
    {
      id: 'd24q3',
      question: 'You passed your test 18 months ago. How many penalty points would get your licence revoked?',
      options: ['3', '6', '9', '12'],
      answer: 1,
      explain: 'Under the New Drivers Act, 6 or more points within two years of passing your first test means your licence is revoked.',
      rules: [1005]
    },
    {
      id: 'd24q4',
      question: 'When does a car first need an MOT?',
      options: ['When it’s one year old', 'When it’s three years old', 'When it’s five years old', 'Only when you sell it'],
      answer: 1,
      explain: 'Annex 3: a car needs an MOT once it’s three years old, then every year.',
      rules: [1003]
    },
    {
      id: 'd24q5',
      question: 'Who can supervise a learner driver?',
      options: ['Anyone with a full licence', 'Someone aged 21 or over who has held a full licence for that type of car for 3 years', 'Anyone over 18', 'Only a driving instructor'],
      answer: 1,
      explain: 'Annex 3: the supervisor must be at least 21 and have held a full licence for at least three years.',
      rules: [1003]
    }
  ]
};
