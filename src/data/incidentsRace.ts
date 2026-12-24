// What rival leaders put on your desk (race update R2, CONTENT §22): a call to
// pause, and a research truce. Numbers in RACE_ASKS (balance.ts), rules in
// src/sim/incident/raceRules.ts. Yours to answer: no executive settles them.
import type { IncidentSpec } from './incidents';

export const RACE_SPECS: Record<string, IncidentSpec> = {
  RACE_PAUSE: {
    id: 'RACE_PAUSE',
    title: 'A call to stop for a while',
    scope: 'company',
    trigger: 'triggered',
    yours: true,
    cooldownWeeks: 0,
    text: '{leader} of {rival} wants every lab to stop training for {weeks} weeks and let the safety people catch up. The careful and the open labs have said yes. The rest are watching you.',
    texts: [
      'A letter from {leader} at {rival}: “Nobody will stop alone. Will you stop with me?” It asks for {weeks} weeks without training, starting now.',
    ],
    pct: ['caught'],
    options: [
      {
        id: 'sign',
        label: 'Sign, and mean it',
        effect:
          'Your training waits {weeks} weeks. So does theirs. Safety coverage +{safety} for {safetyWeeks} weeks.',
      },
      {
        id: 'cheat',
        label: 'Sign, and keep training',
        effect:
          'You train on while they wait. {caught} chance it comes out: Overall −{hit} for {hitWeeks} weeks and a feud.',
      },
      {
        id: 'refuse',
        label: 'Say no',
        effect: 'Nobody stops. {leader} will think less of you.',
      },
    ],
    worst: 'refuse',
  },
  RACE_TRUCE: {
    id: 'RACE_TRUCE',
    title: 'A truce over research',
    scope: 'company',
    trigger: 'triggered',
    yours: true,
    cooldownWeeks: 0,
    text: '{leader} of {rival} rang to suggest a truce: a year of shared safety notes, and no calls to each other’s researchers.',
    texts: [
      'Over a very ordinary lunch, {leader} of {rival} offered a year’s truce. Swap safety notes, leave each other’s people alone.',
    ],
    options: [
      {
        id: 'agree',
        label: 'Shake on it',
        effect:
          'For {weeks} weeks: neither lab poaches from the other, and your new models hide a little less. {rival} learns a little too.',
      },
      {
        id: 'decline',
        label: 'We work alone',
        effect: 'No truce. No hard feelings, or not many.',
      },
    ],
    worst: 'decline',
  },
};
