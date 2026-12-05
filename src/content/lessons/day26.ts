import type { LessonContent } from '../schema';
import { day07 } from './day07';

/**
 * Day 26 — Independent driving: following a sat nav round Little Ashby, with
 * a "tell me" question before you move off and a "show me" while you drive.
 */
export const day26: LessonContent = {
  day: 26,
  world: 4,
  title: 'Independent driving and show me, tell me',
  subtitle: 'Sat nav, show me and tell me',
  sceneId: 'town',
  checks: 'town',
  rules: [150, 97, 1006, 1003],

  briefing: [
    {
      title: 'Twenty minutes on your own',
      say: 'On the real test there’s about twenty minutes of independent driving. Most people follow a sat nav the examiner sets up; some follow road signs instead. It shows the examiner you can make your own decisions.',
      points: ['About 20 of the 35 minutes', 'Usually a sat nav set by the examiner', 'Sometimes following road signs instead'],
      diagram: 'satnav'
    },
    {
      title: 'Going the wrong way is not a fault',
      say: 'Here’s the secret: if you go the wrong way, it doesn’t matter, as long as you do it safely. Don’t swerve across lanes to make a turn. Take the wrong road, and the sat nav will sort you out. And you can always ask me to repeat a direction.',
      points: ['A wrong turn is not a fault, if done safely', 'Never swerve late for a turn', 'You can ask for directions to be confirmed'],
      diagram: 'satnav'
    },
    {
      title: 'Sat navs and distraction',
      say: 'Set the sat nav before you set off, and glance at it, never stare. Listen to the voice. Your eyes belong on the road (rule one-fifty).',
      points: ['Set it up before moving off', 'Glance, don’t stare; listen to it', 'You MUST keep proper control (rule 150)'],
      diagram: 'satnav'
    },
    {
      title: 'Show me, tell me',
      say: 'You’ll get two vehicle safety questions. A tell me question before you drive, where you explain how you’d check something, like the tyres or the brakes. And a show me question while you’re driving, like washing the windscreen or switching on the headlights. Get one wrong and it’s a driving fault.',
      points: ['Tell me: before you drive (explain a check)', 'Show me: while driving (do it when safe)', 'A wrong answer is one driving fault'],
      diagram: 'practical-test'
    }
  ],

  test: {
    ...day07.test!,
    intro: 'Test drive. I’ve set the sat nav: follow its directions, and do the right thing if it surprises you. First, a question for you.',
    satnav: true,
    tellMe: true,
    showMe: { at: { x0: -170, x1: -154, z0: -110, z1: -70 }, control: 'wipers' }
  },

  quiz: [
    {
      id: 'd26q1',
      question: 'During independent driving you take the wrong road by mistake. What happens?',
      options: ['It’s a serious fault', 'Nothing, as long as you drive safely: it isn’t marked as a fault', 'You fail automatically', 'The test ends early'],
      answer: 1,
      explain: 'Going the wrong way during independent driving doesn’t count against you, as long as you don’t make a fault while doing it.',
      rules: [150]
    },
    {
      id: 'd26q2',
      question: 'When should you set your sat nav?',
      options: ['While you’re driving, at a straight bit', 'Before you set off', 'At red traffic lights', 'Whenever it beeps'],
      answer: 1,
      explain: 'Rule 150: in-car systems can distract you. Set them before you set off.',
      rules: [150]
    },
    {
      id: 'd26q3',
      question: 'Where would you find the recommended tyre pressures for a car?',
      options: ['On the tyre wall', 'In the vehicle handbook (manufacturer’s guide)', 'On the MOT certificate', 'On the number plate'],
      answer: 1,
      explain: 'A “tell me” question: the manufacturer’s guide gives the pressures. Check them with a reliable gauge when the tyres are cold.',
      rules: [1006]
    },
    {
      id: 'd26q4',
      question: 'How would you know there’s a problem with the anti-lock brakes?',
      options: ['The car pulls to the left', 'The ABS warning light comes on and stays on', 'The horn sounds', 'The brake pedal glows'],
      answer: 1,
      explain: 'A “tell me” question: if the ABS warning light stays on, there’s a fault.',
      rules: [1006]
    }
  ]
};
