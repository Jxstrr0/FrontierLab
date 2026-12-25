// Scenario starts (race update R6, SIMULATION §27): a new game bent into a
// harder opening. Pure and seeded like the rest of the simulation, so a daily
// challenge is the same lab on every phone. The goals are in scenarioGoal.ts.
import {
  DAILY,
  MACRO_MIN_PHASE_WEEKS,
  MACRO_TARGETS,
  RIVAL_MODEL,
  SCENARIO,
} from '../config/balance';
import { DAILY_LAB } from '../data/scenarios';
import { REFERENCE_BUILDS } from '../data/equipment';
import { buildBranch, hireManager, resolveIncident, setDelegation, setOffered } from './commands';
import { amortizedPayment, lendersNearYou } from './corporateDebt';
import { dailyLab } from './daily';
import { advanceWeeks } from './engine';
import { newId } from './ids';
import { managerChoice, optionBlocker } from './incidents';
import { newGame, type NewGameOptions } from './newGame';
import { bestRivalModel } from './rivalModels';
import type { ScenarioId } from './scenarioTypes';
import type { GameState, Lot } from './state';

/** A new game on a scenario start. A daily run has the shorter clock. */
export function newScenario(opts: NewGameOptions, id: ScenarioId, daily?: string): GameState {
  const startCash =
    id === 'recession'
      ? SCENARIO.recession.startCash
      : (opts.startCash ?? (daily ? DAILY.startCash : undefined));
  const state = newGame({ ...opts, startCash });
  const weeks = daily ? DAILY.weeks : SCENARIO.weeks;
  // Marked before the setup, so weeks played there (rescue) already count as a
  // scenario's; its clock starts once the setup is done.
  const scenario = { id, startWeek: 0, endWeek: Infinity, ...(daily ? { daily } : {}) };
  state.scenario = scenario;
  SETUPS[id](state);
  scenario.startWeek = state.clock.week;
  scenario.endWeek = state.clock.week + weeks;
  return state;
}

/** A calendar day's lab, ready to play: the same on every phone. */
export function newDailyGame(day: string, version: string): GameState {
  const { seed, cityId, scenario } = dailyLab(day);
  return newScenario({ seed, cityId, version, ...DAILY_LAB }, scenario, day);
}

const SETUPS: Record<ScenarioId, (state: GameState) => void> = {
  recession: startInRecession,
  rescue: inheritFailingLab,
  behind: putRivalsAhead,
  // The rule itself is in the launch (activateModel), not the opening.
  open: () => undefined,
};

function startInRecession(state: GameState): void {
  const { gdp, inflation, unemployment, termPremium } = MACRO_TARGETS.recession;
  for (const c of Object.values(state.world.countries))
    Object.assign(c, {
      phase: 'recession',
      weeksInPhase: MACRO_MIN_PHASE_WEEKS - SCENARIO.recession.weeks,
      gdp,
      inflation,
      unemployment,
      termPremium,
    });
}

function putRivalsAhead(state: GameState): void {
  const ahead = SCENARIO.behindYears * RIVAL_MODEL.perYear;
  for (const r of Object.values(state.rivals)) if (r.model) r.model.quality += ahead;
  const best = bestRivalModel(state) ?? 0;
  state.training.frontierBase = best;
  state.race.from = { week: state.clock.week, quality: best };
}

/** The last owner opened one office, ran it for half a year, borrowed and left. */
function inheritFailingLab(state: GameState): void {
  const lot = middlingLot(state);
  const built = lot && buildBranch(state, { lotId: lot.id, build: REFERENCE_BUILDS.mid });
  if (built?.ok) {
    const pool = [...(state.people.managerCandidates[lot!.cityId] ?? [])];
    const skill = (m: (typeof pool)[number]) =>
      Object.values(m.skills).reduce((sum, v) => sum + v, 0);
    const manager = pool.sort((a, b) => skill(b) - skill(a))[0];
    if (manager) hireManager(state, built.branchId, manager.id);
    setOffered(state, built.branchId, 'api', true);
    setDelegation(state, built.branchId, 'staffing', true);
  }
  for (let w = 0; w < SCENARIO.rescue.weeks; w++) {
    advanceWeeks(state, 1);
    for (const inc of [...state.incidents.active]) {
      const pick = [managerChoice(state, inc), ...inc.options.map((o) => o.id)].find(
        (o) => !optionBlocker(state, inc, o),
      );
      if (pick) resolveIncident(state, inc.id, pick);
    }
  }
  const { cash, loan, rate, loanWeeks, rating } = SCENARIO.rescue;
  const c = state.company;
  c.retainedEarnings += cash - c.cash - loan;
  c.cash = cash;
  c.appRating = rating;
  const lender = lendersNearYou(state)[0];
  const id = newId(state, 'loan');
  state.corporateDebt.loans[id] = {
    id,
    lenderId: lender?.id ?? '',
    principal: loan,
    balance: loan,
    rate,
    termWeeks: loanWeeks,
    weeksLeft: loanWeeks,
    payment: amortizedPayment(loan, rate, loanWeeks),
    startWeek: state.clock.week,
  };
}

function middlingLot(state: GameState): Lot | undefined {
  const free = Object.values(state.world.lots).filter(
    (l) => !l.occupant && l.cityId === state.world.currentCityId,
  );
  const mid = free
    .filter((l) => l.district === 'midtown')
    .sort((a, b) => a.weeklyRent - b.weeklyRent);
  return mid[Math.floor(mid.length / 2)] ?? free[0];
}
