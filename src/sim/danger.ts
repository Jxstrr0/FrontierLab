// What can go wrong for a lab that coasts or cuts corners (race update R4,
// SIMULATION §16.20). Standing far behind the best rival costs sign-ups,
// customers and morale, a little at first and with a warning well before it
// starts; stay there and a bigger lab offers to buy you. A Critical or
// Restricted safety tier costs customers, contracts and researchers.
import { BUYOUT, FALLING_BEHIND as F, SAFETY_BITE as B } from '../config/balance';
import { loseContract } from './contracts';
import { pushEvent } from './events';
import { raiseIncident } from './incidents';
import { clamp } from './math';
import { bestRivalModel } from './rivalModels';
import { stream } from './rng';
import type { GameState, RivalBank } from './state';
import { yourResearchers } from './talent';
import { activeModel, modelQuality } from './underwriting';

/** Points your model stands behind the best rival's (0 when it doesn't). */
export const behindBy = (state: GameState): number =>
  Math.max(0, (bestRivalModel(state) ?? 0) - modelQuality(activeModel(state)));

/** Weeks since the race began for this career: new saves from the start, old ones from loading. */
const raceWeeks = (state: GameState) => state.clock.week - (state.race?.from?.week ?? 0);

/**
 * How hard falling behind bites, 0–1: nothing within `free` points or in the
 * race's first graceWeeks, everything at free + span.
 */
export function lag(state: GameState): number {
  if (raceWeeks(state) < F.graceWeeks) return 0;
  return clamp((behindBy(state) - F.free) / F.span, 0, 1);
}

/** New customers while behind: they compare before they sign. */
export const lagSignups = (state: GameState): number => 1 - F.signups * lag(state);

const bite = (state: GameState): number => B.churn[state.company.tier] ?? 1;

/** Churn on every plan and usage book: falling behind, and a lab nobody trusts. */
export const dangerChurn = (state: GameState): number => (1 + F.churn * lag(state)) * bite(state);

/** Usage customers stop building on a model that is behind. */
export const lagOrganic = (state: GameState): number => 1 - lag(state);

/** Points off every team's morale target. */
export const lagMorale = (state: GameState): number => F.morale * lag(state);

/** Weekly, after the race moves: the warning, and the offer that comes to a lab left behind. */
export function runDanger(state: GameState): void {
  const race = state.race;
  if (race.over || raceWeeks(state) < F.graceWeeks) return;
  const gap = behindBy(state);
  if (gap < F.warnAt - F.warnReset) delete race.warned;
  else if (gap >= F.warnAt && race.warned === undefined) {
    race.warned = state.clock.week;
    pushEvent(state, 'FALLING_BEHIND', { gap }, 2);
  }
  race.behindWeeks = lag(state) >= BUYOUT.fromLag ? (race.behindWeeks ?? 0) + 1 : 0;
  if (race.behindWeeks < BUYOUT.afterWeeks || state.race.final) return;
  const last = race.offeredWeek;
  if (last !== undefined && state.clock.week - last < BUYOUT.everyWeeks) return;
  const buyer = suitor(state);
  if (!buyer) return;
  if (raiseIncident(state, 'BUYOUT_OFFER', 'company', 'company', { rivalId: buyer.id }))
    race.offeredWeek = state.clock.week;
}

/** The lab that would buy you: the one with the best model. */
export const suitor = (state: GameState): RivalBank | undefined =>
  Object.values(state.rivals)
    .filter((r) => r.status === 'active' && r.model)
    .sort((a, b) => b.model!.quality - a.model!.quality || (a.id < b.id ? -1 : 1))[0];

/** Quarter start: a tier nobody trusts loses you a contract, a researcher and the market's patience. */
export function safetyBiteQuarter(state: GameState): void {
  const odds = B.quarterly[state.company.tier] ?? 0;
  if (odds <= 0) return;
  const rng = stream(state, 'danger');
  const contracts = Object.values(state.businesses)
    .filter((b) => b.vendor?.type === 'player')
    .sort((a, b) => (b.contractValue ?? 0) - (a.contractValue ?? 0) || (a.id < b.id ? -1 : 1))
    .slice(0, B.topContracts);
  if (contracts.length > 0 && rng.chance(odds))
    loseContract(state, rng, rng.pick(contracts), 'safety');
  const team = yourResearchers(state);
  if (team.length > 0 && rng.chance(odds)) {
    const r = rng.pick(team);
    delete r.employer;
    delete r.joinedWeek;
    pushEvent(state, 'RESEARCHER_QUIT', { researcherId: r.id, name: r.name, stars: r.stars }, 2);
  }
  if (state.stock.status === 'public' && rng.chance(odds)) {
    state.stock.sentiment *= 1 - B.sentiment;
    pushEvent(state, 'INVESTORS_WORRIED', { tier: state.company.tier }, 2);
  }
}
