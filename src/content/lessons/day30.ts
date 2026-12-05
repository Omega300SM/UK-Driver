import type { LessonContent } from '../schema';

/** Day 30 — Graduation: what comes next, a last set of questions, and the certificate. */
export const day30: LessonContent = {
  day: 30,
  world: 4,
  title: 'Graduation',
  subtitle: 'What happens next, and your certificate',
  sceneId: 'town',
  checks: 'town',
  graduation: true,
  badge: 'graduate',
  rules: [1003, 1005, 97, 149, 95],

  briefing: [
    {
      title: 'Thirty days',
      say: 'Thirty days ago you didn’t know where the handbrake was. Since then: junctions, roundabouts, crossings, country lanes, motorways, fog and the dark. I’m proud of you. You’ve learned to look well ahead, to plan, and to be kind to the people who share the road with you. That’s what makes a good driver, not speed or flash. Now let’s talk about the real thing.',
      points: ['Week 1: the basics in Little Ashby', 'Week 2: Mill Town’s roundabouts and crossings', 'Weeks 3 and 4: fast roads, the law, mock tests'],
      diagram: 'graduation'
    },
    {
      title: 'Your next steps',
      say: 'One: apply for your provisional licence on gov.uk. Two: book lessons with a DVSA-approved instructor; a game is no substitute for a real car. Three: pass your theory test. Then book your practical. You must pass the theory test before you can book the practical.',
      points: ['Provisional licence on gov.uk', 'Lessons with an approved driving instructor', 'Theory test, then the practical'],
      diagram: 'practical-test'
    },
    {
      title: 'After you pass',
      say: 'After you pass, remember the two-year rule: six points and you lose your licence. Think about Pass Plus, and practise on motorways with an instructor. And drive like I’m still sitting next to you, with my handbag on my lap.',
      points: ['6 points in 2 years: licence revoked', 'Consider Pass Plus', 'Keep learning: every drive is a lesson'],
      diagram: 'new-drivers'
    }
  ],

  quiz: [
    {
      id: 'd30q1',
      question: 'What must you pass before you can book your practical driving test?',
      options: ['Nothing', 'The theory test', 'An eyesight test at an optician', 'Pass Plus'],
      answer: 1,
      explain: 'You need a provisional licence and a theory test pass before you can book the practical test.',
      rules: [1003]
    },
    {
      id: 'd30q2',
      question: 'Within how long of passing your test will 6 penalty points get your licence revoked?',
      options: ['6 months', '1 year', '2 years', '5 years'],
      answer: 2,
      explain: 'The New Drivers Act: 6 or more points within two years of passing and your licence is revoked.',
      rules: [1005]
    },
    {
      id: 'd30q3',
      question: 'Which is the legal reference for the rules of the road in Great Britain?',
      options: ['This game', 'The Highway Code (and the laws it refers to)', 'A sat nav', 'Social media'],
      answer: 1,
      explain: 'The Highway Code on gov.uk. Rules with MUST or MUST NOT are the law.',
      rules: [97]
    },
    {
      id: 'd30q4',
      question: 'You’re running late. Your phone rings while you’re driving. What should you do?',
      options: ['Answer it quickly on speaker in your hand', 'Let it ring, and call back once you’ve stopped somewhere safe', 'Answer at the next red light', 'Text back instead'],
      answer: 1,
      explain: 'Rule 149: never use a hand-held phone while driving, even stopped at lights. Pull over somewhere safe first.',
      rules: [149]
    }
  ]
};
