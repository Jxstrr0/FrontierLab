// Rules for what rival leaders put on your desk (race update R2, SIMULATION
// §16.17): a call to pause training and a research truce.
import { RACE_ASKS as A, WORLD_RISK } from '../../config/balance';
import { pushEvent } from '../events';
import { moveWorldRisk } from '../raceWorld';
import { raceOf } from '../raceRecord';
import { warm, say } from '../rivalRace';
import type { GameState, Incident, RivalBank } from '../state';
import { addEffect } from './effects';
import type { IncidentData, IncidentRule } from './helpers';

/** The lab that is asking; debug tools force the case without one. */
function introduce(state: GameState, data: IncidentData): void {
  const active = Object.values(state.rivals).filter((r) => r.status === 'active');
  const r = state.rivals[String(data.rivalId)] ?? active[0];
  data.rivalId = r?.id ?? '';
  data.rival = r?.name ?? 'A rival lab';
  data.leader = r?.ceo || 'The head';
}

const asker = (state: GameState, inc: Incident): RivalBank | undefined =>
  state.rivals[String(inc.data.rivalId)];

const RACE_PAUSE: IncidentRule = {
  prepare(state, _scope, data) {
    introduce(state, data);
    data.weeks = A.pauseWeeks;
    data.safety = String(A.pauseSafety);
    data.safetyWeeks = A.pauseSafetyWeeks;
    data.caught = A.caught;
    data.hit = String(A.caughtOverall);
    data.hitWeeks = A.caughtWeeks;
  },
  costs: () => ({ sign: 0, cheat: 0, refuse: 0 }),
  apply(state, inc, optionId) {
    const r = asker(state, inc);
    if (optionId === 'refuse') {
      if (r) warm(state, r, A.refuseRegard);
      return 'The letter went out without your name on it.';
    }
    state.race.pauseUntil = state.clock.week + A.pauseWeeks;
    if (optionId === 'cheat') state.race.cheating = true;
    else {
      delete state.race.cheating;
      moveWorldRisk(state, WORLD_RISK.pause);
      addEffect(state, 'riskCoverage', 'company', A.pauseSafety, A.pauseSafetyWeeks);
    }
    for (const x of Object.values(state.rivals))
      if (x.status === 'active' && raceOf(state, x).style !== 'reckless')
        warm(state, x, A.signRegard);
    pushEvent(
      state,
      'RACE_PAUSED',
      {
        rivalId: r?.id ?? '',
        rival: r?.name ?? 'the labs',
        leader: r?.ceo ?? '',
        weeks: A.pauseWeeks,
      },
      2,
    );
    return optionId === 'cheat'
      ? 'Signed. The lights on the training floor stay on, behind blinds.'
      : `Signed. The cluster goes quiet for ${A.pauseWeeks} weeks.`;
  },
};

const RACE_TRUCE: IncidentRule = {
  prepare(state, _scope, data) {
    introduce(state, data);
    data.weeks = A.truceWeeks;
  },
  costs: () => ({ agree: 0, decline: 0 }),
  apply(state, inc, optionId) {
    const r = asker(state, inc);
    if (!r) return undefined;
    if (optionId === 'decline') {
      warm(state, r, A.declineRegard);
      return `${r.ceo} took it well.`;
    }
    const race = raceOf(state, r);
    race.truceUntil = state.clock.week + A.truceWeeks;
    warm(state, r, A.truceRegard);
    moveWorldRisk(state, WORLD_RISK.truce);
    if (r.model) r.model.quality += A.truceGain;
    const quote = say(state, r, 'truce');
    pushEvent(
      state,
      'RACE_TRUCE_SIGNED',
      { rivalId: r.id, rival: r.name, leader: r.ceo, quote },
      2,
    );
    return `Agreed with ${r.name} for a year.`;
  },
};

export const RACE_RULES: Record<string, IncidentRule> = { RACE_PAUSE, RACE_TRUCE };
