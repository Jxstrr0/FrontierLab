// Rules for the buyout offer (race update R4, SIMULATION §16.20): the price is
// the company's value less a discount that grows with every refusal, and taking
// it ends the career as Absorbed.
import { BUYOUT } from '../../config/balance';
import { behindBy } from '../danger';
import { pushEvent } from '../events';
import { roundToStep } from '../math';
import { founderStake } from '../shares';
import { companyValuation } from '../valuation';
import { num, type IncidentRule } from './helpers';

const BUYOUT_OFFER: IncidentRule = {
  prepare(state, _scope, data) {
    const active = Object.values(state.rivals).filter((r) => r.status === 'active');
    const r = state.rivals[String(data.rivalId)] ?? active[0];
    data.rivalId = r?.id ?? '';
    data.rival = r?.name ?? 'A bigger lab';
    data.leader = r?.ceo || 'Its head';
    data.gap = behindBy(state).toFixed(1);
    const share = Math.max(
      BUYOUT.floor,
      BUYOUT.share - BUYOUT.lessEach * (state.race.refused ?? 0),
    );
    data.price = roundToStep(companyValuation(state) * share, BUYOUT.step);
    data.payout = roundToStep(num(data, 'price') * founderStake(state), BUYOUT.step);
  },
  costs: () => ({ refuse: 0, sell: 0 }),
  apply(state, inc, optionId) {
    if (optionId !== 'sell') {
      state.race.refused = (state.race.refused ?? 0) + 1;
      return `${String(inc.data.leader)} said the door stays open.`;
    }
    state.personal.cash += num(inc.data, 'payout');
    state.flags.gameOver = 'absorbed';
    pushEvent(
      state,
      'LAB_SOLD',
      {
        lab: state.meta.bankName,
        rivalId: String(inc.data.rivalId),
        rival: String(inc.data.rival),
        leader: String(inc.data.leader),
        price: num(inc.data, 'price'),
      },
      1,
    );
    return undefined;
  },
};

export const DANGER_RULES: Record<string, IncidentRule> = { BUYOUT_OFFER };
