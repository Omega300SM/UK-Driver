import type { LessonContent } from '../schema';
import { DAY22_CLIPS } from '../hazardClips';

/** Day 22 — Hazard perception: spotting developing hazards in all three places you've driven. */
export const day22: LessonContent = {
  day: 22,
  world: 4,
  title: 'Hazard perception',
  subtitle: 'Spot the hazard before it becomes a problem',
  sceneId: 'town',
  checks: 'town',
  badge: 'hazard-hawk',
  rules: [126, 146, 155, 163, 215],

  briefing: [
    {
      title: 'Week four: becoming an expert',
      say: 'Week four. You can drive; now we make you an expert. That starts with your eyes. Today you won’t drive at all. I’ll show you clips from the roads you know, and you tap the moment you see a hazard starting to develop.',
      points: ['No driving today: you watch', 'Clips from Little Ashby, Mill Town and Devon', 'Tap when a hazard starts to develop'],
      diagram: 'hazard-perception'
    },
    {
      title: 'What is a developing hazard?',
      say: 'A developing hazard is something that would make you take action: slow down, stop, or change direction. A parked car is a hazard, but it isn’t developing. A car coming towards you that you’ll have to wait for is.',
      points: ['Something that makes you slow down, stop or steer', 'Parked car: a hazard, but not developing', 'Oncoming car you must wait for: developing'],
      diagram: 'hazard-perception'
    },
    {
      title: 'How it’s scored',
      say: 'On the real test, the sooner you respond once it starts to develop, the more points you get, up to five per hazard. There are fourteen clips, and you need forty-four out of seventy-five. Here, it’s simpler: tap the hazard itself while it develops, and you’ve spotted it.',
      points: ['Real test: 14 clips, up to 5 points each hazard', 'Pass mark 44 out of 75', 'Here: tap the hazard on screen to spot it'],
      diagram: 'theory-test'
    },
    {
      title: 'Don’t tap like a woodpecker',
      say: 'On the real test, if you click all the time or in a pattern, you score zero for that clip. Same here: more than ten taps and the clip doesn’t count. Watch, think, then tap.',
      points: ['Constant tapping scores zero', 'More than 10 taps: the clip won’t count', 'Look for clues: brake lights, a bike, headlights'],
      diagram: 'none'
    }
  ],

  hazards: {
    intro: 'Six clips. The car drives itself. Tap the road user who becomes a developing hazard, as soon as you see it developing.',
    clips: DAY22_CLIPS,
    passPct: 66
  },

  quiz: [
    {
      id: 'd22q1',
      question: 'On the hazard perception test, what is a developing hazard?',
      options: ['Any parked vehicle', 'Something that would make you take action, such as slowing down, stopping or changing direction', 'A road sign', 'Anything that moves'],
      answer: 1,
      explain: 'DVSA defines a developing hazard as something that would cause you to take action, like changing speed or direction.',
      rules: [146]
    },
    {
      id: 'd22q2',
      question: 'How many points do you need to pass the hazard perception part of the theory test?',
      options: ['30 out of 50', '44 out of 75', '43 out of 50', '60 out of 75'],
      answer: 1,
      explain: 'There are 14 clips worth up to 75 points, and the pass mark is 44. (43 out of 50 is the multiple-choice pass mark.)',
      rules: [146]
    },
    {
      id: 'd22q3',
      question: 'You’re approaching a horse rider on a narrow road. What should you do?',
      options: ['Sound your horn so they know you’re there', 'Slow down to 10 mph or less, be patient, and pass wide and slow when safe', 'Rev the engine gently', 'Overtake quickly to get past'],
      answer: 1,
      explain: 'Rule 215: slow down to a maximum of 10 mph, be patient, don’t sound your horn or rev your engine, and pass wide and slow, allowing at least 2 metres.',
      rules: [215]
    },
    {
      id: 'd22q4',
      question: 'You meet a vehicle on a single-track road. The passing place is on your right. What should you do?',
      options: ['Pull into it', 'Wait opposite it so the other vehicle can pull in', 'Reverse to the last junction', 'Flash your lights so they back up'],
      answer: 1,
      explain: 'Rule 155: pull into a passing place on your left, or wait opposite one on your right.',
      rules: [155]
    }
  ]
};
