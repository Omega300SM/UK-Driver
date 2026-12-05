import type { LessonContent } from '../schema';
import { DAY27_CLIPS } from '../hazardClips';

/**
 * Day 27 — Mock theory test: 25 multiple-choice questions against the clock
 * from everything so far, then six hazard perception clips. Both parts must
 * be passed. The full 50-question mock is on the home screen.
 */
export const day27: LessonContent = {
  day: 27,
  world: 4,
  title: 'Mock theory test',
  subtitle: '25 questions, then hazard perception',
  sceneId: 'town',
  checks: 'town',
  badge: 'theory-ready',
  rules: [146, 163, 215],

  briefing: [
    {
      title: 'The real theory test',
      say: 'The real theory test has two parts, on the same day. Fifty multiple-choice questions in fifty-seven minutes, where you need forty-three. Then fourteen hazard perception clips, where you need forty-four out of seventy-five. You have to pass both.',
      points: ['50 questions in 57 minutes: pass mark 43', '14 clips, 75 points: pass mark 44', 'Pass both parts on the same day'],
      diagram: 'theory-test'
    },
    {
      title: 'Today’s mock',
      say: 'Today’s is half length: twenty-five questions in twenty-nine minutes, and you need twenty-two. No feedback until the end, just like the real thing. You can skip and come back. Then six hazard clips. When you’re ready for the full fifty questions, it’s on the home screen under Practice.',
      points: ['25 questions, 29 minutes, pass mark 22', 'Skip and come back to the tricky ones', 'Then 6 hazard clips: spot 4 to pass'],
      diagram: 'theory-test'
    },
    {
      title: 'Exam technique',
      say: 'Read every word of the question. Words like not, most, and least change everything. Rule out the silly answers first. And if two answers both look right, the safer one is usually it. Skip anything you’re stuck on and come back to it at the end. And keep an eye on the clock: about a minute a question is plenty, so there’s no need to rush.',
      points: ['Read every word: NOT, MOST, LEAST', 'Rule out the silly answers', 'Unsure? The safest answer is usually right'],
      diagram: 'none'
    }
  ],

  theory: {
    intro: 'Twenty-five questions, twenty-nine minutes. Pass mark twenty-two. Off you go, and no peeking at your notes.',
    count: 25,
    minutes: 29,
    passMark: 22
  },
  hazards: {
    intro: 'Part two: six clips. Tap the developing hazard as soon as you see it developing.',
    clips: DAY27_CLIPS,
    passPct: 66
  },

  quiz: []
};
