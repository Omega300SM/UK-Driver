/**
 * Car "show me, tell me" vehicle safety questions, paraphrased from the DVSA
 * list on gov.uk (checked 5 December 2026; see NEEDS_REVIEW.md). On the
 * practical test a "tell me" question is asked before you drive and a "show me"
 * question while you drive; a wrong answer is a driving fault.
 */
export interface TellMeQuestion {
  id: string;
  question: string;
  /** The first option is the right one; screens shuffle them. */
  options: [string, string, string];
  explain: string;
}

export const TELL_ME: TellMeQuestion[] = [
  {
    id: 'brakes',
    question: 'Tell me how you’d check that the brakes are working before starting a journey.',
    options: [
      'They shouldn’t feel spongy or slack. Test them as you set off: the car shouldn’t pull to one side.',
      'Pump the pedal ten times with the engine off.',
      'Look for a green brake light on the dashboard.'
    ],
    explain: 'Brakes shouldn’t feel spongy or slack, test them as you set off, and the car shouldn’t pull to one side.'
  },
  {
    id: 'tyre-pressures',
    question: 'Tell me where you’d find the recommended tyre pressures for this car and how they should be checked.',
    options: [
      'In the manufacturer’s guide. Use a reliable gauge, check when the tyres are cold, and don’t forget the spare.',
      'On the tyre wall. Check them after a long drive when they’re warm.',
      'Squeeze the tyre by hand: if it gives, add air.'
    ],
    explain: 'The manufacturer’s guide gives the pressures. Use a reliable gauge, check and adjust when the tyres are cold, include the spare, and refit the valve caps.'
  },
  {
    id: 'head-restraint',
    question: 'Tell me how you make sure your head restraint is correctly adjusted so it gives the best protection in a crash.',
    options: [
      'The rigid part should be at least as high as your eyes or the top of your ears, and as close to the back of your head as is comfortable.',
      'As low as it goes, so it doesn’t block the rear view.',
      'Level with your shoulders, tilted forward.'
    ],
    explain: 'The rigid part of the restraint should be at least as high as the eye or top of the ears, and as close to the back of the head as is comfortable.'
  },
  {
    id: 'tread',
    question: 'Tell me how you’d check the tyres to make sure they have enough tread depth and are in a generally safe condition.',
    options: [
      'No cuts or bulges, and at least 1.6 mm of tread across the central three-quarters of the tyre and around the whole circumference.',
      'At least 1 mm of tread on the outer edges.',
      'If the tyre isn’t flat, it’s fine.'
    ],
    explain: 'No cuts or bulges, and at least 1.6 mm of tread depth across the central three-quarters of the breadth of the tyre and around the entire outer circumference.'
  },
  {
    id: 'abs',
    question: 'Tell me how you’d know if there was a problem with your anti-lock braking system.',
    options: ['The ABS warning light would come on and stay on.', 'The brake pedal would light up.', 'The horn would sound.'],
    explain: 'A warning light should come on if there’s a fault with the anti-lock braking system.'
  },
  {
    id: 'brake-lights',
    question: 'Tell me how you’d check the brake lights are working on this car.',
    options: [
      'Press the brake pedal and look at reflections in windows or garage doors, or ask someone to help.',
      'Switch on the hazard lights and look at the dashboard.',
      'You can’t check them without a garage.'
    ],
    explain: 'Operate the brake pedal and use reflections in windows or doors, or ask someone to help.'
  },
  {
    id: 'power-steering',
    question: 'Tell me how you’d check that the power-assisted steering is working before starting a journey.',
    options: [
      'Gentle pressure on the wheel while starting the engine should give a slight movement, or the steering should feel light just after moving off.',
      'Turn the wheel to full lock with the engine off.',
      'Check for a power steering light that stays green.'
    ],
    explain: 'If the steering becomes heavy, the system may not be working. Gentle pressure on the wheel as the engine starts should give a slight but noticeable movement, or turning just after moving off gives an immediate indication.'
  },
  {
    id: 'rear-fog',
    question: 'Tell me how you’d switch on the rear fog light and explain when you’d use it.',
    options: [
      'Dipped headlights on, then the fog light switch; check the warning light. Use it only when visibility is seriously reduced.',
      'Use it whenever it rains so cars behind can see you.',
      'It comes on by itself at night.'
    ],
    explain: 'Operate the switch (dipped headlights on first if needed), check the warning light is on, and use it only when visibility is seriously reduced (rule 236).'
  },
  {
    id: 'main-beam',
    question: 'Tell me how you switch your headlights from dipped to main beam and how you’d know main beam is on.',
    options: [
      'Push or pull the light stalk; the blue main beam warning light comes on.',
      'Press the hazard button twice.',
      'Main beam comes on automatically above 50 mph.'
    ],
    explain: 'Operate the switch (with the ignition or engine on if needed) and check the blue main beam warning light.'
  },
  {
    id: 'oil',
    question: 'Open the bonnet and tell me how you’d check that the engine has enough oil.',
    options: [
      'Find the dipstick or oil level indicator and check the level is between the minimum and maximum marks.',
      'Look at the colour of the exhaust smoke.',
      'Check the coolant tank level.'
    ],
    explain: 'Identify the dipstick or oil level indicator and check the level against the minimum and maximum markers.'
  },
  {
    id: 'coolant',
    question: 'Open the bonnet and tell me how you’d check that the engine has enough coolant.',
    options: [
      'Check the level is between the high and low marks on the header tank, and say how you’d top it up.',
      'Feel the radiator while the engine is running.',
      'Look at the dipstick.'
    ],
    explain: 'Identify the high and low level markings on the header tank (or radiator filler cap) and describe how to top up to the correct level.'
  },
  {
    id: 'brake-fluid',
    question: 'Open the bonnet and tell me how you’d check that you have a safe level of hydraulic brake fluid.',
    options: [
      'Find the brake fluid reservoir and check the level against the high and low marks.',
      'Press the brake pedal hard: if it stops, the fluid is fine.',
      'Look under the car for drips.'
    ],
    explain: 'Identify the reservoir and check the level against the high and low markings.'
  }
];

/** "Show me" questions the game can ask: each maps to a control on screen. */
export const SHOW_ME = {
  lights: 'When it’s safe to do so, can you show me how you’d switch on your dipped headlights?',
  horn: 'When it’s safe to do so, can you show me how you’d operate the horn?',
  wipers: 'When it’s safe to do so, can you show me how you’d wash and clean the front windscreen?'
} as const;

/** Every "show me" question on the DVSA list (for the briefing and quiz). */
export const SHOW_ME_ALL = [
  'How you’d wash and clean the rear windscreen',
  'How you’d wash and clean the front windscreen',
  'How you’d switch on your dipped headlights',
  'How you’d set the rear demister',
  'How you’d operate the horn',
  'How you’d demist the front windscreen',
  'How you’d open and close the side window'
];
