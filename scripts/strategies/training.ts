// Training runs for scripted strategies (stage C6b): once there is a Products
// floor and enough cash, train the next model generation on a slice of cash,
// focused on the model's weakest axis, and switch to each new model that beats
// the current one.
import { TRAINING } from '../../src/config/balance';
import type { TrainingBet } from '../../src/data/trainingBets';
import * as cmd from '../../src/sim/commands';
import { atModelCeiling, frontierCostMult } from '../../src/sim/frontier';
import { riskBand, type RiskBand } from '../../src/sim/modelEval';
import type { GameState, UnderwritingModel } from '../../src/sim/state';
import { activeModel, modelQuality } from '../../src/sim/underwriting';

/** Training term in weeks. */
const RUN_WEEKS = 24;
/** Start a run only with this many minimum weekly budgets in cash. */
const CASH_FLOOR_RUNS = 40;
/** The most a strategy spends on training a week, × the frontier cost (§16.12). */
const MAX_WEEKLY = 150_000;

export interface TrainingHabits {
  /** Share of cash a week a run may spend. */
  cashShare: number;
  bet: TrainingBet;
  /** Length of a run; RUN_WEEKS when left out. */
  weeks?: number;
  /** Tests new models, and fixes those whose hidden risk is in one of these bands. */
  tests: boolean;
  fixes: RiskBand[];
}

/** True once a new model may ship: tested and fixed as the habits ask. */
function ready(state: GameState, m: UnderwritingModel, h: TrainingHabits): boolean {
  const e = m.eval;
  if (!e || m.launchedWeek !== undefined || !h.tests) return true;
  if (e.job) return false;
  if (!e.known) return !cmd.testModel(state, m.id).ok;
  if (!e.fixed && h.fixes.includes(riskBand(e.risk))) return !cmd.fixModel(state, m.id).ok;
  return true;
}

export function manageTraining(state: GameState, habits: TrainingHabits): void {
  const { cashShare, bet } = habits;
  const current = activeModel(state);
  const best = Object.values(state.underwriting.models)
    .filter((m) => m.source === 'trained')
    .sort((a, b) => modelQuality(b) - modelQuality(a))[0];
  if (
    best &&
    best.id !== current.id &&
    modelQuality(best) > modelQuality(current) &&
    ready(state, best, habits)
  )
    cmd.activateModel(state, best.id);
  if (!state.departments.products || state.training.run || atModelCeiling(state)) return;
  if (state.company.cash < CASH_FLOOR_RUNS * TRAINING.minWeekly) return;
  const weeklyBudget = Math.min(
    MAX_WEEKLY * frontierCostMult(state),
    Math.max(TRAINING.minWeekly, state.company.cash * cashShare),
  );
  const radar = current.radar;
  const focus = radar.indexOf(Math.min(...radar));
  cmd.startTrainingRun(state, {
    name: `Gen ${state.training.generation + 1}`,
    focus,
    weeks: habits.weeks ?? RUN_WEEKS,
    weeklyBudget,
    bet,
  });
}
