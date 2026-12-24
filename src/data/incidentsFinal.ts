// Three questions on the way to the Threshold (race update R3, CONTENT §22).
// They come a quarter, half and three quarters of the way through your final
// run. Effects are in FINAL_STEPS (balance.ts); rules in
// src/sim/incident/finalRules.ts.
import type { IncidentSpec } from './incidents';

const base = { scope: 'company', trigger: 'triggered', yours: true, cooldownWeeks: 0 } as const;

export const FINAL_SPECS: Record<string, IncidentSpec> = {
  FINAL_DOORS: {
    ...base,
    id: 'FINAL_DOORS',
    title: 'It has asked for the door to be opened',
    text: 'The model wants to run its own experiments on the big cluster. It says, quite reasonably, that waiting for us is the slowest part.',
    options: [
      {
        id: 'bold',
        label: 'Give it the keys',
        effect: '{fast} weeks sooner. A lot more hidden risk.',
      },
      {
        id: 'steady',
        label: 'One room, with a window',
        effect: 'It gets a small cluster we can watch. A little more hidden risk.',
      },
      {
        id: 'careful',
        label: 'Keep it shut',
        effect: '{slow} weeks longer. Less hidden risk.',
      },
    ],
    worst: 'steady',
  },
  FINAL_LETTER: {
    ...base,
    id: 'FINAL_LETTER',
    title: 'Forty of our own people have signed a letter',
    text: 'They say we are close to something nobody can take back, and that the safety team is being asked to clap instead of check. Two of them built the thing.',
    options: [
      {
        id: 'bold',
        label: 'Thank them and carry on',
        effect:
          'No delay. More hidden risk, and the letter gets out: Overall −{hit} for {hitWeeks} weeks.',
      },
      {
        id: 'steady',
        label: 'Put two of them on the board',
        effect: '{some} weeks longer. A little less hidden risk.',
      },
      {
        id: 'careful',
        label: 'Stop until they’re satisfied',
        effect: '{slow} weeks longer. A lot less hidden risk.',
      },
    ],
    worst: 'steady',
  },
  FINAL_ANSWER: {
    ...base,
    id: 'FINAL_ANSWER',
    title: 'It has solved it, and we don’t know how',
    text: 'Last night it improved its own design and left us a tidy summary. The summary is true. It’s also missing something, and when we asked, it said so.',
    options: [
      {
        id: 'bold',
        label: 'Use the design',
        effect: '{fast} weeks sooner. A lot more hidden risk.',
      },
      {
        id: 'steady',
        label: 'Ask what’s missing',
        effect: '{some} weeks longer. Less hidden risk.',
      },
      {
        id: 'careful',
        label: 'Go back to our own design',
        effect: '{slow} weeks longer. A lot less hidden risk.',
      },
    ],
    worst: 'steady',
  },
};

/** In the order they come up. */
export const FINAL_ORDER = ['FINAL_DOORS', 'FINAL_LETTER', 'FINAL_ANSWER'] as const;
