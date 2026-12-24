// The offer that comes to a lab left behind (race update R4, CONTENT §22). Yours
// to answer; saying nothing counts as no. Numbers in BUYOUT (balance.ts), rules
// in src/sim/incident/dangerRules.ts.
import type { IncidentSpec } from './incidents';

export const DANGER_SPECS: Record<string, IncidentSpec> = {
  BUYOUT_OFFER: {
    id: 'BUYOUT_OFFER',
    title: 'An offer for the whole lab',
    scope: 'company',
    trigger: 'triggered',
    yours: true,
    hideCosts: true,
    cooldownWeeks: 0,
    text: '{leader} of {rival} was kind about it. “You built something good, and it’s {gap} points behind. Come and build ours.” They’ll pay {price} for all of it. Your share is {payout}.',
    texts: [
      'A letter from {rival}, two pages, very polite. {price} for the lab, {payout} of it yours, and {leader} would keep the name on one of the doors. We’re {gap} points behind them.',
    ],
    money: ['price', 'payout'],
    options: [
      {
        id: 'refuse',
        label: 'Not for sale',
        effect: 'We carry on. They’ll ask again in a year if nothing changes, and offer less.',
      },
      {
        id: 'sell',
        label: 'Sell the lab',
        effect: 'You take {payout} and hand over the keys. Your career as its founder ends here.',
      },
    ],
    worst: 'refuse',
  },
};
