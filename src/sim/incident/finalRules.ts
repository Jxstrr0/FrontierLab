// Rules for the three questions on your run at the Threshold (race update R3,
// SIMULATION §16.19). Each answer moves the run's weeks and its hidden risk.
import { FINAL_STEPS as F } from '../../config/balance';
import { FINAL_ORDER } from '../../data/incidentsFinal';
import { stepFinal } from '../threshold';
import { addEffect } from './effects';
import type { IncidentRule } from './helpers';

type Lean = 'bold' | 'steady' | 'careful';

const rule = (type: (typeof FINAL_ORDER)[number]): IncidentRule => ({
  prepare(_state, _scope, data) {
    data.fast = -F[type].bold[0];
    data.some = F[type].steady[0];
    data.slow = F[type].careful[0];
    data.hit = String(F.letterHit);
    data.hitWeeks = F.letterWeeks;
  },
  costs: () => ({ bold: 0, steady: 0, careful: 0 }),
  apply(state, _inc, optionId) {
    const [weeks, risk] = F[type][optionId as Lean];
    stepFinal(state, weeks, risk);
    if (type === 'FINAL_LETTER' && optionId === 'bold')
      addEffect(state, 'rating', 'company', -F.letterHit, F.letterWeeks, 'overall');
  },
});

export const FINAL_RULES: Record<string, IncidentRule> = Object.fromEntries(
  FINAL_ORDER.map((type) => [type, rule(type)]),
);
