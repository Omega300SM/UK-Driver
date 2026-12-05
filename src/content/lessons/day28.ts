import type { LessonContent } from '../schema';
import { day09 } from './day09';

/**
 * Day 28 — Mock practical test: Mill Town's Magic Roundabout by sat nav,
 * with "tell me" and "show me" questions, marked exactly like the real test.
 */
export const day28: LessonContent = {
  day: 28,
  world: 4,
  title: 'Mock practical test',
  subtitle: 'Everything, marked like the real thing',
  sceneId: 'millTown',
  checks: 'millTown',
  rules: [92, 97, 159, 185, 188, 150, 1006],

  briefing: [
    {
      title: 'The real practical test',
      say: 'The real test takes about forty minutes, with around thirty-five minutes of driving. An eyesight check first: reading a number plate from twenty metres. Then a tell me question, then normal driving, maybe a manoeuvre, maybe an emergency stop, and about twenty minutes following a sat nav or signs.',
      points: ['Eyesight: a number plate at 20 metres', 'About 35 minutes of driving', 'Independent driving for around 20 minutes'],
      diagram: 'practical-test'
    },
    {
      title: 'How you pass',
      say: 'You pass with no more than fifteen driving faults and no serious or dangerous faults. Make a mistake? Don’t give up. Plenty of people think they’ve failed and they haven’t. Put it behind you and drive the next bit well.',
      points: ['15 driving faults or fewer', 'No serious or dangerous faults', 'Made a mistake? Keep going'],
      diagram: 'boss'
    },
    {
      title: 'Today',
      say: 'Today it’s the Magic Roundabout, following the sat nav, with a tell me question before we go and a show me question on the way. I’ll be as quiet as a real examiner: no chat, no hints, just directions. If you’re not sure what the sat nav means, take your best guess and do it safely. And breathe. You’ve done all of this before. Good luck.',
      points: ['Tell me question first', 'Follow the sat nav', 'A show me question while driving'],
      diagram: 'magic'
    }
  ],

  test: {
    ...day09.test!,
    intro: 'This is your mock test. The sat nav will take you round the Magic Roundabout. First, a tell me question.',
    satnav: true,
    tellMe: true,
    showMe: { at: { x0: 194, x1: 202, z0: -140, z1: -104 }, control: 'lights' }
  },

  quiz: [
    {
      id: 'd28q1',
      question: 'How many driving faults can you make and still pass the practical test?',
      options: ['5', '10', '15', '20'],
      answer: 2,
      explain: 'You pass with 15 or fewer driving (minor) faults and no serious or dangerous faults.',
      rules: [159]
    },
    {
      id: 'd28q2',
      question: 'At what distance must you be able to read a car number plate in good daylight (new-style plates)?',
      options: ['10 metres', '20 metres', '30 metres', '50 metres'],
      answer: 1,
      explain: 'The eyesight check: read a new-style number plate from 20 metres. Rule 92: you MUST be able to do this whenever you drive. Fail it on the day and the test doesn’t go ahead.',
      rules: [92]
    },
    {
      id: 'd28q3',
      question: 'Your examiner asks you to show how you’d wash and clean the front windscreen. When should you do it?',
      options: ['Immediately, whatever is happening', 'When it’s safe to do so', 'Only once you’ve stopped', 'At the end of the test'],
      answer: 1,
      explain: '“Show me” questions are asked while you drive. Do it when it’s safe: the driving comes first.',
      rules: [150]
    },
    {
      id: 'd28q4',
      question: 'You’re turning right at a mini-roundabout. What should you signal?',
      options: ['Nothing', 'Right on the approach, then left after passing the exit before yours', 'Left on the approach', 'Hazard lights'],
      answer: 1,
      explain: 'Rules 186 and 188: mini-roundabouts are approached like normal ones. Signal right on approach, and left after passing the exit before the one you want.',
      rules: [188]
    }
  ]
};
