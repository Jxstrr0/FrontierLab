// Evaluating a trained model (race update R1, SIMULATION §16.12). A run's score
// is known the week it ends; what is hiding in the model isn't. Tests show the
// hidden risk, a fix trains most of it out, and a model that ships with it
// brings more jailbreaks, lawsuits and leaks while it serves customers.
import { MODEL_EVAL, TRAINING_RISK } from '../config/balance';
import type { Pentagon } from '../data/types';
import { pushEvent } from './events';
import { isPaused } from './safety';
import type { GameState, ModelEval, UnderwritingModel } from './state';
import { activeModel, RADAR, trainedRadar } from './underwriting';

export type RiskBand = 'low' | 'some' | 'high';

export const riskBand = (risk: number): RiskBand =>
  risk < TRAINING_RISK.low ? 'low' : risk < TRAINING_RISK.high ? 'some' : 'high';

/** The price of tests or a fix: a share of what the model's run cost. */
export function evalCost(e: ModelEval, kind: 'test' | 'fix'): number {
  const share = kind === 'test' ? MODEL_EVAL.testShare : MODEL_EVAL.fixShare;
  return Math.max(MODEL_EVAL.minCost, Math.round((e.spent * share) / 1000) * 1000);
}

/** The newest trained model still waiting for a decision, or in the lab. */
export function modelToJudge(state: GameState): UnderwritingModel | undefined {
  return Object.values(state.underwriting.models)
    .filter((m) => m.eval && !m.eval.shelved && m.launchedWeek === undefined)
    .sort((a, b) => (b.generation ?? 0) - (a.generation ?? 0))[0];
}

/** How the serving model's hidden risk scales its incidents; 1 for models without one. */
export function modelRiskMult(state: GameState): number {
  const e = activeModel(state).eval;
  return e ? TRAINING_RISK.incidentBase + TRAINING_RISK.incidentSlope * e.risk : 1;
}

/** Tick step 7: tests and fixes move on a week. They wait for a Products floor and through a pause. */
export function runModelEvals(state: GameState): void {
  if (!state.departments.products || isPaused(state)) return;
  for (const m of Object.values(state.underwriting.models)) {
    const e = m.eval;
    if (!e?.job) continue;
    e.job.weeksLeft -= 1;
    if (e.job.weeksLeft > 0) continue;
    const kind = e.job.kind;
    delete e.job;
    if (kind === 'test') e.known = true;
    else fix(state, m, e);
    pushEvent(
      state,
      kind === 'test' ? 'MODEL_TESTED' : 'MODEL_FIXED',
      { modelId: m.id, name: m.name, band: riskBand(e.risk) },
      3,
    );
  }
}

function fix(state: GameState, m: UnderwritingModel, e: ModelEval): void {
  e.fixed = true;
  e.risk *= MODEL_EVAL.fixKeeps;
  m.lift = (m.lift ?? [0, 0, 0, 0, 0]).map((v, i) =>
    i === RADAR.safety ? v : v - MODEL_EVAL.fixLift,
  ) as Pentagon;
  m.radar = trainedRadar(state, m);
}
